import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";
import { AssignmentStep } from "@/types/domain";

function getTailoredFallbackSteps(assignmentTitle: string, courseName: string): {
  steps: { title: string; estimatedMins: number }[];
  coachingAdvice: string;
  whyExplanation: string;
} {
  const lower = `${assignmentTitle} ${courseName}`.toLowerCase();

  if (lower.includes("lab") || lower.includes("experiment") || lower.includes("bio") || lower.includes("chem") || lower.includes("phys")) {
    return {
      steps: [
        { title: `Audit & clean raw lab data and calculate summary statistics`, estimatedMins: 60 },
        { title: `Draft Methodology, Materials, and Experimental Procedure`, estimatedMins: 75 },
        { title: `Produce graphs/figures and write Results & Discussion`, estimatedMins: 90 },
        { title: `Draft Conclusion, verify bibliography, and self-check against lab rubric`, estimatedMins: 45 }
      ],
      coachingAdvice: `For "${assignmentTitle}", we structured your lab writeup by tackling data analysis first so your Results & Discussion flow naturally without guesswork.`,
      whyExplanation: "Completing data figures before drafting discussion sections reduces rewrite cycles and keeps cognitive load low."
    };
  }

  if (lower.includes("code") || lower.includes("programming") || lower.includes("cs ") || lower.includes("algorithm") || lower.includes("software") || lower.includes("data structure")) {
    return {
      steps: [
        { title: `Review assignment spec, define I/O contracts & scaffold core data structures`, estimatedMins: 60 },
        { title: `Implement primary algorithm logic and main operational methods`, estimatedMins: 90 },
        { title: `Construct edge-case test suites, run memory/time checks, and debug`, estimatedMins: 75 },
        { title: `Refactor code formatting, add inline docstrings, and run submission autograder`, estimatedMins: 45 }
      ],
      coachingAdvice: `For "${assignmentTitle}", separating architecture and edge-case testing prevents you from getting stuck in late-night debugging loops.`,
      whyExplanation: "Scaffolding tests and interfaces before heavy implementation protects against architectural dead ends."
    };
  }

  if (lower.includes("exam") || lower.includes("midterm") || lower.includes("final") || lower.includes("test") || lower.includes("quiz")) {
    return {
      steps: [
        { title: `Review lecture slide decks & consolidate high-yield formula cheat-sheet`, estimatedMins: 75 },
        { title: `Execute timed practice exam problems under test-like conditions`, estimatedMins: 90 },
        { title: `Review missed questions and perform targeted spaced-repetition drills`, estimatedMins: 60 },
        { title: `Final active-recall walkthrough of core concepts and edge scenarios`, estimatedMins: 45 }
      ],
      coachingAdvice: `For "${assignmentTitle}", active retrieval with timed practice questions yields significantly higher retention than passive rereading.`,
      whyExplanation: "Timed practice and error auditing activate retrieval pathways and eliminate false confidence."
    };
  }

  if (lower.includes("proposal") || lower.includes("paper") || lower.includes("essay") || lower.includes("thesis") || lower.includes("report") || lower.includes("policy") || lower.includes("capstone")) {
    return {
      steps: [
        { title: `Gather primary scholarly sources and outline core thesis & section headers`, estimatedMins: 75 },
        { title: `Draft literature review & background context sections`, estimatedMins: 90 },
        { title: `Develop primary arguments, data evidence, and policy/recommendation synthesis`, estimatedMins: 90 },
        { title: `Refine transition flow, format citations (APA/MLA), and finalize abstract/summary`, estimatedMins: 60 }
      ],
      coachingAdvice: `For "${assignmentTitle}", breaking research and drafting into distinct milestones ensures your arguments remain cohesive and well-supported.`,
      whyExplanation: "Separating evidence synthesis from final structural editing guarantees clarity and academic rigor."
    };
  }

  if (lower.includes("presentation") || lower.includes("slide") || lower.includes("pitch") || lower.includes("speech")) {
    return {
      steps: [
        { title: `Map out narrative storyline, core thesis, and audience takeaway points`, estimatedMins: 45 },
        { title: `Design slide deck visuals, charts, and key bullet points`, estimatedMins: 75 },
        { title: `Write presentation script and speaker cue notes`, estimatedMins: 60 },
        { title: `Rehearse run-through twice with timer and refine slide transitions`, estimatedMins: 45 }
      ],
      coachingAdvice: `For "${assignmentTitle}", rehearsing with a live timer prevents overrunning presentation limits and boosts confidence.`,
      whyExplanation: "Separating visual slide preparation from spoken rehearsal prevents slide-reading during delivery."
    };
  }

  // Default tailored for general academic assignments
  return {
    steps: [
      { title: `Deconstruct assignment prompt rubric and compile required source materials`, estimatedMins: 60 },
      { title: `Draft foundational outline and complete core section milestones`, estimatedMins: 90 },
      { title: `Synthesize findings, verify calculations/arguments, and address gaps`, estimatedMins: 75 },
      { title: `Final polish, reference validation, and submission checklist verification`, estimatedMins: 45 }
    ],
    coachingAdvice: `Here is a custom step-by-step breakdown tailored to "${assignmentTitle}". Notice each session is capped at 90m to maintain peak focus.`,
    whyExplanation: "Chunking complex deliverables into sub-90m milestones prevents cognitive fatigue and procrastination."
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { assignmentTitle, courseName, totalHours, mode, showMeRequested } = body;

    const ai = getGeminiClient();

    if (!ai) {
      const fallback = getTailoredFallbackSteps(assignmentTitle || "Assignment", courseName || "General");
      const defaultSteps: AssignmentStep[] = fallback.steps.map((s, idx) => ({
        id: `step-${Date.now()}-${idx + 1}`,
        assignmentId: "temp",
        title: s.title,
        estimatedMins: Math.min(s.estimatedMins, 90),
        status: "todo",
        order: idx + 1
      }));

      return NextResponse.json({
        steps: defaultSteps,
        coachingAdvice: fallback.coachingAdvice,
        whyExplanation: fallback.whyExplanation
      });
    }

    const systemPrompt = `You are Allearna, an expert student executive-functioning coach.
Your goal is to break down the specific academic assignment into 3-5 manageable, highly actionable steps customized specifically to the assignment topic and discipline.
Guidelines:
1. Every step must be directly tailored to the specific assignment title and course subject (e.g. if it's a biology lab, use lab terminology; if computer science, use coding/testing terminology; if a policy paper, use research/drafting terminology).
2. Each step must have a realistic time estimate in minutes (strictly capped at 90 minutes per session to prevent cognitive fatigue).
3. Use active, motivating verbs (e.g., "Synthesize", "Scaffold", "Calculate", "Draft", "Audit").
4. Respect the student's mode: ${mode || "collaborative"}.
${showMeRequested ? "The student requested 'Show me how' for the first step: provide a concrete example of what starting that step looks like." : ""}
Return valid JSON matching the schema.`;

    const jsonSchema = {
      type: "object",
      properties: {
        steps: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              estimatedMins: { type: "integer" }
            },
            required: ["title", "estimatedMins"]
          }
        },
        coachingAdvice: { type: "string" },
        whyExplanation: { type: "string" }
      },
      required: ["steps", "coachingAdvice", "whyExplanation"]
    };

    const response = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: systemPrompt,
      input: `Break down: Course "${courseName || "General"}", Assignment: "${assignmentTitle}", Target Total Hours: ${totalHours || 4} hours.`,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: jsonSchema
      }
    });

    const parsed = JSON.parse(response.output_text || "{}");
    const rawSteps = parsed.steps && parsed.steps.length > 0 ? parsed.steps : getTailoredFallbackSteps(assignmentTitle, courseName).steps;
    const steps: AssignmentStep[] = rawSteps.map((s: any, idx: number) => ({
      id: `step-${Date.now()}-${idx + 1}`,
      assignmentId: "temp",
      title: s.title,
      estimatedMins: Math.min(s.estimatedMins || 60, 90),
      status: "todo",
      order: idx + 1
    }));

    return NextResponse.json({
      steps,
      coachingAdvice: parsed.coachingAdvice || `Tailored breakdown generated for ${assignmentTitle}.`,
      whyExplanation: parsed.whyExplanation || "Capping study steps at 90 minutes keeps focus sustainable and prevents burnout."
    });
  } catch (err: any) {
    console.error("Breakdown error:", err);
    // Even if Gemini fails at runtime, return tailored fallback rather than erroring out
    const body = await req.json().catch(() => ({}));
    const fallback = getTailoredFallbackSteps(body.assignmentTitle || "Assignment", body.courseName || "General");
    const defaultSteps: AssignmentStep[] = fallback.steps.map((s, idx) => ({
      id: `step-${Date.now()}-${idx + 1}`,
      assignmentId: "temp",
      title: s.title,
      estimatedMins: Math.min(s.estimatedMins, 90),
      status: "todo",
      order: idx + 1
    }));

    return NextResponse.json({
      steps: defaultSteps,
      coachingAdvice: fallback.coachingAdvice,
      whyExplanation: fallback.whyExplanation
    });
  }
}
