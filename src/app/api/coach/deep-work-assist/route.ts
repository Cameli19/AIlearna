import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { question, contextAssignment, imageBase64 } = body;

    const ai = getGeminiClient();

    if (!ai) {
      // Offline fallback: Socratic hints and scaffolding without direct answers
      return NextResponse.json({
        hint: `Great question about "${contextAssignment || 'this task'}". Let's think through this step by step:

1. **First Principle**: What is the core theorem, concept, or prompt question being asked here?
2. **Breakdown**: If you isolate the given information from what you need to find, what is the gap between them?
3. **Cognitive Trick (Feynman Method)**: Try explaining the problem in simple words as if teaching a classmate. Where does the explanation feel fuzzy?

Try starting with just the first step or definition, and tell me what you see!`,
        conceptBreakdown: [
          "Define the primary terms and parameters",
          "Identify the relevant formula or framework from your lectures",
          "Work through a small example before tackling the full problem"
        ],
        studyTrick: "Use the 5-Minute Rule: write down your first rough thought without worrying about perfection."
      });
    }

    const systemInstruction = `You are AIlearna's Deep Work Socratic Learning Coach.
Your STRICT instruction:
1. NEVER provide direct solutions, answers to homework problems, completed essays, or direct exam solutions.
2. ALWAYS use the Socratic method: ask probing questions, illuminate underlying principles, break down intimidating problems into bite-sized micro-steps, and recommend cognitive study tricks (e.g. Feynman technique, active recall, rubber duck debugging).
3. If an image or assignment prompt is provided, help the student interpret what the question is asking and how to approach it methodically.
4. Keep your tone encouraging, collegiate, and focused on building student agency and deep understanding.`;

    const prompt = `Student working on: ${contextAssignment || "General Coursework"}
Student Question / Friction: ${question}

Provide Socratic scaffolding, guidance, and study tips in JSON format with fields:
- hint: string (encouraging Socratic guidance and questions to help them solve it themselves)
- conceptBreakdown: array of strings (key concepts or sub-steps to look at)
- studyTrick: string (a concrete cognitive trick or memory technique)`;

    const interactionPayload: any = {
      model: GEMINI_MODEL,
      system_instruction: systemInstruction,
      input: prompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            hint: { type: "string" },
            conceptBreakdown: { type: "array", items: { type: "string" } },
            studyTrick: { type: "string" }
          },
          required: ["hint", "conceptBreakdown", "studyTrick"]
        }
      }
    };

    const response = await ai.interactions.create(interactionPayload);
    const parsed = JSON.parse(response.output_text || "{}");

    return NextResponse.json({
      hint: parsed.hint || "What is the very first step in this problem? Try stating the knowns and unknowns.",
      conceptBreakdown: parsed.conceptBreakdown || ["Identify key concepts", "Relate to course notes"],
      studyTrick: parsed.studyTrick || "Active recall: test yourself without looking at the notes."
    });
  } catch (err: any) {
    console.error("Deep work assist error:", err);
    return NextResponse.json({
      hint: "Let's break this down: What is the main objective of this task? Try identifying the first sub-problem to solve.",
      conceptBreakdown: ["Clarify requirements", "Identify key lecture concepts"],
      studyTrick: "Feynman technique: explain it simply in your own words."
    });
  }
}
