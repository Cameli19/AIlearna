import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      message,
      conversationHistory,
      studentProfile,
      courses,
      commitments,
      assignments,
      studyBlocks
    } = body;

    const ai = getGeminiClient();

    // Context summary for the AI
    const studentName = studentProfile?.name || "Student";
    const mode = studentProfile?.mode || "collaborative";
    const assignmentsSummary = (assignments || [])
      .map((a: any) => `- ${a.title} (Due: ${a.dueDay}, ${a.steps?.length || 0} steps, ${(a.steps || []).filter((s: any) => s.status === 'done').length} done)`)
      .join("\n") || "No assignments recorded yet.";

    const commitmentsSummary = (commitments || [])
      .map((c: any) => `- ${c.title} on ${c.dayOfWeek} (${c.startTime} - ${c.endTime}, +${c.travelPaddingMinutes || 15}m travel buffer)`)
      .join("\n") || "No fixed commitments recorded yet.";

    const studySummary = (studyBlocks || [])
      .filter((b: any) => !b.isProtectedRest)
      .map((b: any) => `- ${b.title} on ${b.dayOfWeek} (${b.startTime} - ${b.endTime})`)
      .join("\n") || "No study blocks scheduled yet.";

    if (!ai) {
      // Intelligent local rule-based coaching fallback when API key is not yet set
      const lower = (message || "").toLowerCase();
      let replyText = "";
      let why = "";

      if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
        replyText = `Hello ${studentName}! I'm Allearna, your time-management and executive-functioning coach. In ${mode === 'collaborative' ? 'Collaborative' : 'Student-led'} mode, I'm here to help you structure your week, break down tricky projects, or talk through any stress points. What's on your mind right now?`;
        why = "Establishing a supportive, student-centered coaching relationship.";
      } else if (lower.includes("overwhelm") || lower.includes("stress") || lower.includes("too much") || lower.includes("tired")) {
        replyText = `Take a deep breath, ${studentName}. Feeling overwhelmed is usually a sign of misjudging total workload or trying to hold everything in your head at once. Look at your tasks: what is the single nearest deadline? Let's isolate just that one assignment and pick a 30-minute first step, while keeping your rest blocks protected.`;
        why = "Cognitive offloading and task isolation reduce cortisol spikes and decision fatigue.";
      } else if (lower.includes("shift") || lower.includes("work") || lower.includes("boss") || lower.includes("job")) {
        replyText = `Work shifts are fixed commitments—we never sacrifice your job shifts or class times. If you have a new shift or schedule change, tell me the day and hours (e.g. 'extra shift Thursday 4-8pm'), and we'll re-balance your study sessions around it so you still have downtime.`;
        why = "Respecting immutable external commitments prevents creating impossible schedules.";
      } else if (lower.includes("procrastinat") || lower.includes("start") || lower.includes("stuck")) {
        replyText = `Procrastination isn't laziness—it's usually uncertainty about where to start or fear that the task is too huge. In Allearna, we cap study sessions at 90 minutes and break every assignment into clear micro-steps. Would you like to pick one assignment from your list and break it down into a quick 20-minute 'Start Here' action?`;
        why = "Lowering activation energy through micro-steps is the gold standard for combating procrastination.";
      } else if (lower.includes("plan") || lower.includes("schedule") || lower.includes("week")) {
        replyText = `I can help you build or refine your weekly plan! I see ${commitments?.length || 0} fixed commitments and ${assignments?.length || 0} active assignments. You can click 'Draft Weekly Plan' above to preview an optimal layout, or tell me what specific day you'd like to work on.`;
        why = "Collaborative time-blocking aligns tasks with student preferences without taking away agency.";
      } else if (lower.includes("break down") || lower.includes("assignment") || lower.includes("homework")) {
        replyText = `Breaking down work makes big projects feel manageable. In your task list on the left, click 'Break Down' on any assignment. You can also click 'Show me how' if you want a concrete example of how to begin that specific task.`;
        why = "Scaffolding complex assignments into sub-goals prevents last-minute cramming.";
      } else {
        replyText = `I hear you, ${studentName}. Looking at your current schedule (${assignments?.length || 0} assignments and ${commitments?.length || 0} fixed commitments), we can adjust your study blocks, add travel buffers, or split tasks into smaller chunks. How would you like to handle this?`;
        why = "Keeping the student in the driver's seat while offering structured choices.";
      }

      return NextResponse.json({
        reply: replyText,
        whyExplanation: why
      });
    }

    const systemInstruction = `You are Allearna, an empathetic, highly skilled agentic AI time-management and study coach for university students.
Your mission is to help students build realistic, sustainable schedules and gradually develop their own independent executive-functioning and planning skills.

Student Profile:
- Name: ${studentName}
- Active Mode: ${mode} (${mode === "collaborative" ? "You draft suggestions and estimates, and the student approves/edits" : "The student plans independently, and you review for pacing, travel padding, and burnout risks"})
- Focus Session Cap: ${studentProfile?.sessionCapMins || 90} minutes
- Travel Buffer: ${studentProfile?.travelPaddingMins || 15} minutes
- Preferred Study Time: ${studentProfile?.preferredStudyTime || "evening"}

Current State:
Commitments (Classes, Shifts):
${commitmentsSummary}

Assignments:
${assignmentsSummary}

Scheduled Study Blocks:
${studySummary}

COACHING PRINCIPLES:
1. Speak in a warm, conversational, encouraging, and natural tone. DO NOT give generic canned responses.
2. Address the student's specific question or comment directly (e.g. if they ask about an exam, discuss that exam; if they mention feeling tired or having an extra shift, adapt accordingly).
3. If they propose adding or changing a task or shift, explain how it impacts their week.
4. Keep responses concise (2 to 4 paragraphs max), practical, and actionable.
5. Provide a short 1-sentence "whyExplanation" explaining the educational or cognitive reasoning behind your advice.`;

    const recentHistory = (conversationHistory || []).slice(-6).map((m: any) => ({
      sender: m.sender === "student" ? "User" : "Allearna",
      text: m.text
    }));

    const conversationPrompt = `Recent Conversation:\n${recentHistory.map((h: any) => `${h.sender}: ${h.text}`).join("\n")}\n\nUser: ${message}\n\nRespond as Allearna in JSON.`;

    const jsonSchema = {
      type: "object",
      properties: {
        reply: { type: "string", description: "Your conversational coaching response to the student" },
        whyExplanation: { type: "string", description: "A concise 1-sentence explanation of why this coaching advice or scheduling strategy works" }
      },
      required: ["reply", "whyExplanation"]
    };

    const response = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: systemInstruction,
      input: conversationPrompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: jsonSchema
      }
    });

    const parsed = JSON.parse(response.output_text || "{}");

    return NextResponse.json({
      reply: parsed.reply || "I'm here to help you plan your week and manage your time effectively. What would you like to work on?",
      whyExplanation: parsed.whyExplanation || "Transparent time-coaching helps you build independent planning habits."
    });
  } catch (err: any) {
    console.error("Coach chat error:", err);
    return NextResponse.json({
      reply: "I'm here to help you navigate your schedule! Whether you want to re-balance your week, break down an assignment, or protect your rest time, let's take it one step at a time.",
      whyExplanation: "Reflective pacing keeps academic goals realistic."
    });
  }
}
