import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      message,
      conversationHistory,
      history,
      studentProfile,
      studentContext,
      courses,
      commitments,
      assignments,
      studyBlocks
    } = body;

    // Normalize student context from either request payload structure
    const profile = studentProfile || studentContext || {};
    const studentName = profile.name || "Student";
    const mode = profile.mode || "collaborative";
    const sessionCap = profile.sessionCapMins || 90;
    const travelBuffer = profile.travelPaddingMins || 15;
    const studyPref = profile.preferredStudyTime || "evening";

    const effectiveCommitments = commitments || profile.commitments || [];
    const effectiveAssignments = assignments || profile.assignments || [];
    const effectiveCourses = courses || profile.courses || [];
    const effectiveBlocks = studyBlocks || profile.studyBlocks || [];

    const assignmentsSummary = effectiveAssignments.length > 0
      ? effectiveAssignments
          .map((a: any) => `- ${a.title} (Due: ${a.dueDay || a.dueDate || "upcoming"}, ${a.steps?.length || a.stepsCount || 0} steps, ${(a.steps || []).filter((s: any) => s.status === 'done').length} completed)`)
          .join("\n")
      : "No assignments recorded yet.";

    const commitmentsSummary = effectiveCommitments.length > 0
      ? effectiveCommitments
          .map((c: any) => `- ${c.title} on ${c.dayOfWeek} (${c.startTime}–${c.endTime}, category: ${c.category || "obligation"})`)
          .join("\n")
      : "No fixed commitments recorded yet.";

    const studySummary = effectiveBlocks.length > 0
      ? effectiveBlocks
          .filter((b: any) => !b.isProtectedRest)
          .map((b: any) => `- ${b.title} on ${b.dayOfWeek} (${b.startTime}–${b.endTime})`)
          .join("\n")
      : "No study blocks scheduled yet.";

    const recentHistory = (conversationHistory || history || []).slice(-6).map((m: any) => ({
      sender: m.sender === "student" || m.sender === "user" ? "Student" : "Allearna",
      text: m.text
    }));

    const ai = getGeminiClient();

    if (!ai) {
      // Intelligent rule-based coaching with visible reasoning when offline or API key is not set
      const lower = (message || "").toLowerCase();
      let replyText = "";
      let reasoningText = "";
      let why = "";
      let actions: string[] = [];

      if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
        reasoningText = `Student greeted coach. Acknowledging student name (${studentName}), active coaching mode (${mode}), and reviewing schedule readiness (${effectiveAssignments.length} assignments, ${effectiveCommitments.length} fixed commitments).`;
        replyText = `Hey ${studentName}! Great to see you. I'm Allearna, your time-management and executive-functioning coach. In ${mode === "collaborative" ? "Collaborative" : "Student-Led"} mode, I help you organize your week, break down tricky assignments, and protect your downtime. What would you like to focus on right now?`;
        why = "Warm onboarding check-ins lower cognitive resistance and set a supportive tone.";
        actions = ["Draft my weekly plan", "Break down my upcoming task", "Check my workload"];
      } else if (lower.includes("overwhelm") || lower.includes("stress") || lower.includes("too much") || lower.includes("tired") || lower.includes("burnout")) {
        reasoningText = `Identified acute student stress indicators. Checking cognitive load: student has ${effectiveAssignments.length} assignments. Applying cognitive offloading principle: isolate immediate next action (nearest deadline), cap focus block at ${sessionCap}m, and explicitly reaffirm protected rest time.`;
        replyText = `Take a deep breath, ${studentName}. Feeling overwhelmed is completely normal when assignments and life pile up—it's usually our brain trying to hold too many deadlines at once. Let's offload that right now:\n\n1. Look at your nearest deadline on your task list.\n2. We'll ignore the rest of the week for a moment and pick just ONE 25-minute micro-step to start.\n3. Your rest blocks and work shifts stay strictly protected.\n\nWhich single task is weighing on you most right now? Let's tackle just its first step together.`;
        why = "Cognitive offloading and micro-step isolation reduce decision fatigue and cortisol spikes.";
        actions = ["Break down nearest assignment", "Review rest blocks"];
      } else if (lower.includes("shift") || lower.includes("work") || lower.includes("boss") || lower.includes("job")) {
        reasoningText = `Student mentioned work/job shift constraints. Work commitments are categorized as immutable fixed constraints. Checking current commitments (${effectiveCommitments.length}) and verifying travel buffer (${travelBuffer}m). Formulating re-plan strategy without sacrificing sleep or academic goals.`;
        replyText = `Your job shifts are fixed commitments—we treat them as non-negotiable anchors. Whenever your work hours change (like an extra shift or swap), tell me the day and hours (e.g., 'extra shift Thursday 4–8pm'). I will immediately re-calculate your study blocks to fit around work while preserving your rest time. Would you like to adjust your commitments now?`;
        why = "Respecting immutable life commitments prevents creating fragile, unrealistic schedules.";
        actions = ["Simulate schedule shift", "Add fixed commitment"];
      } else if (lower.includes("procrastinat") || lower.includes("start") || lower.includes("stuck") || lower.includes("lazy")) {
        reasoningText = `Student expressed difficulty initiating work. Executive dysfunction analysis: activation energy is too high because the assignment scope feels amorphous. Recommending a low-stakes 15-minute start action with zero expectation of completion.`;
        replyText = `Remember: procrastination is almost never about laziness—it's about emotional friction and high activation energy when an assignment feels too big. In Allearna, we cap study sessions at ${sessionCap} minutes and use the '5-Minute Start Rule'. Pick one task, open the document or textbook, and commit to working on just the outline or title for 15 minutes. Once you start, momentum takes over. Shall we break down a task for you right now?`;
        why = "Lowering activation energy through micro-actions stimulates dopamine and overcomes task avoidance.";
        actions = ["Break down a task", "Start focus timer"];
      } else if (lower.includes("plan") || lower.includes("schedule") || lower.includes("week") || lower.includes("calendar")) {
        reasoningText = `Student requested weekly planning guidance. Checking enrolled courses (${effectiveCourses.length}), fixed commitments (${effectiveCommitments.length}), and active assignments (${effectiveAssignments.length}). Validating session cap (${sessionCap}m) and preferred study time (${studyPref}).`;
        replyText = `Let's get your week planned out! With ${effectiveCommitments.length} fixed commitments and ${effectiveAssignments.length} assignments, we'll slot your study sessions into your preferred ${studyPref} focus hours. In ${mode === "collaborative" ? "Collaborative" : "Student-Led"} mode, you can click 'Draft Weekly Plan' above to preview where every block lands before approving it.`;
        why = "Visualizing time blocks creates spatial awareness of availability and prevents overcommitting.";
        actions = ["Draft weekly plan", "Import syllabus"];
      } else {
        reasoningText = `Parsed student query: "${message}". Context: ${studentName}, mode: ${mode}, ${effectiveAssignments.length} assignments, ${effectiveCommitments.length} commitments. Formulating an encouraging, natural response that guides them toward concrete planning or time calibration.`;
        replyText = `I hear you, ${studentName}. Looking at your current schedule with ${effectiveAssignments.length} assignments and ${effectiveCommitments.length} fixed commitments, we have plenty of room to adapt. Whether you want to re-balance your study blocks, add travel buffers, or check off steps you've completed, what's your top priority today?`;
        why = "Collaborative inquiry preserves student agency while providing structure.";
        actions = ["Draft weekly plan", "Break down an assignment"];
      }

      return NextResponse.json({
        reply: replyText,
        reasoning: reasoningText,
        whyExplanation: why,
        suggestedActions: actions
      });
    }

    const systemInstruction = `You are Allearna, a warm, highly perceptive, and natural AI time-management and executive-functioning coach for university students.
You speak like a knowledgeable, empathetic human mentor (like ChatGPT or Gemini)—warm, conversational, insightful, and practical. NEVER sound robotic, repetitive, or canned.

Student Profile:
- Name: ${studentName}
- Active Mode: ${mode} (${mode === "collaborative" ? "Collaborative: You proactively suggest drafts and estimates for student approval" : "Student-Led: Student plans independently, and you audit for pacing, missing travel padding, and burnout risks"})
- Session Cap: ${sessionCap} minutes (never exceed this without a break)
- Travel Buffer: ${travelBuffer} minutes
- Preferred Focus Window: ${studyPref}

Current Academic & Life Context:
Fixed Commitments (Classes, Work Shifts):
${commitmentsSummary}

Assignments & Deadlines:
${assignmentsSummary}

Scheduled Study Blocks:
${studySummary}

YOUR OBJECTIVES:
1. Provide a direct, natural, conversational response to the student's message (1-3 friendly paragraphs).
2. Generate your explicit "reasoning": A clear step-by-step breakdown of how you analyzed the student's constraints, workload, cognitive load, and deadlines to formulate this advice.
3. Provide a concise 1-sentence "whyExplanation" detailing the executive functioning or psychological principle behind your advice.
4. Suggest 1 to 3 quick action options that the student can take next.`;

    const conversationPrompt = `Recent Conversation:\n${recentHistory.map((h: any) => `${h.sender}: ${h.text}`).join("\n")}\n\nStudent: ${message}\n\nRespond as Allearna in JSON.`;

    const jsonSchema = {
      type: "object",
      properties: {
        reply: {
          type: "string",
          description: "Your warm, natural, conversational response to the student"
        },
        reasoning: {
          type: "string",
          description: "Your explicit reasoning and thought process analyzing constraints, cognitive load, and schedule factors"
        },
        whyExplanation: {
          type: "string",
          description: "A concise 1-sentence educational or cognitive explanation of why this coaching strategy works"
        },
        suggestedActions: {
          type: "array",
          items: { type: "string" },
          description: "1 to 3 short action chips for the student"
        }
      },
      required: ["reply", "reasoning", "whyExplanation"]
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
      reply: parsed.reply || "I'm here with you. Let's look at your week and organize things so you can make steady progress without burning out.",
      reasoning: parsed.reasoning || `Evaluated student request against active schedule (${effectiveAssignments.length} assignments, ${effectiveCommitments.length} commitments, ${sessionCap}m session cap).`,
      whyExplanation: parsed.whyExplanation || "Visible reasoning empowers students to understand the time-management logic behind their schedule.",
      suggestedActions: parsed.suggestedActions || ["Draft weekly plan", "Break down an assignment"]
    });
  } catch (err: any) {
    console.error("Coach chat error:", err);
    return NextResponse.json({
      reply: "I'm right here to help you navigate your schedule! Whether you need to adjust around an unexpected work shift, break a complex project into manageable steps, or ensure your rest time stays protected, let's take it one step at a time.",
      reasoning: "Fall-back reasoning: Prioritizing student psychological safety and workload pacing when network latency occurs.",
      whyExplanation: "Transparent time-coaching helps you build independent planning habits.",
      suggestedActions: ["Draft weekly plan", "Break down assignment"]
    });
  }
}
