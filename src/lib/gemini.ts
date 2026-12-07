import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { BriefAnalysisSchema, type BriefAnalysis } from "./schemas";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

const GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description:
        "A concise 1-2 sentence factual summary of what the client asked for, without inventing requirements.",
    },
    confirmed: {
      type: Type.ARRAY,
      description:
        "Explicitly stated requirements found directly in the original request.",
      items: {
        type: Type.OBJECT,
        properties: {
          text: {
            type: Type.STRING,
            description: "Short label of the confirmed requirement (e.g., 'Landing page').",
          },
          source: {
            type: Type.STRING,
            description:
              "Exact verbatim phrase copied from the original request supporting ONLY this item so it can be highlighted.",
          },
          explanation: {
            type: Type.STRING,
            description: "Brief explanation of why this is confirmed from the text.",
          },
        },
        required: ["text", "source", "explanation"],
      },
    },
    unclear: {
      type: Type.ARRAY,
      description:
        "Vague, subjective, or ambiguous words/phrases in the request that need clarification.",
      items: {
        type: Type.OBJECT,
        properties: {
          text: {
            type: Type.STRING,
            description: "The vague word or phrase (e.g., 'Modern', 'Quickly').",
          },
          source: {
            type: Type.STRING,
            description:
              "Exact verbatim word or short phrase copied from the original request so it can be highlighted.",
          },
          reason: {
            type: Type.STRING,
            description: "Why this wording is ambiguous or open to interpretation.",
          },
        },
        required: ["text", "source", "reason"],
      },
    },
    missing: {
      type: Type.ARRAY,
      description:
        "Important project decisions, constraints, or details absent or still undecided in the request.",
      items: {
        type: Type.OBJECT,
        properties: {
          field: {
            type: Type.STRING,
            description: "Short name of the missing information (e.g., 'Budget Amount', 'Deadline').",
          },
          reason: {
            type: Type.STRING,
            description: "Explanation of what is missing or undecided.",
          },
          priority: {
            type: Type.STRING,
            enum: ["High", "Medium", "Low"],
            description: "Impact priority of clarifying this missing item.",
          },
        },
        required: ["field", "reason", "priority"],
      },
    },
    questions: {
      type: Type.ARRAY,
      description:
        "Unique, non-duplicate client clarification questions derived strictly from the unclear and missing items.",
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: "Clear, polite question to ask the client.",
          },
          priority: {
            type: Type.STRING,
            enum: ["High", "Medium", "Low"],
            description: "Urgency/importance of getting this answer before starting.",
          },
          relatedTo: {
            type: Type.STRING,
            description: "The unclear phrase or missing field this question addresses.",
          },
        },
        required: ["question", "priority", "relatedTo"],
      },
    },
    draftBrief: {
      type: Type.OBJECT,
      description:
        "Structured brief built strictly from confirmed requirements only. Use 'To Be Confirmed' for unconfirmed logistics.",
      properties: {
        projectTitle: {
          type: Type.STRING,
          description: "Neutral project title based only on confirmed facts.",
        },
        overview: {
          type: Type.STRING,
          description: "Brief factual overview of confirmed goals and scope.",
        },
        scope: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Confirmed scope items only.",
        },
        features: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Confirmed features or sections explicitly requested.",
        },
        deliverables: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Explicitly confirmed deliverables (empty if none specified).",
        },
        deadline: {
          type: Type.STRING,
          description: "Confirmed deadline, or 'To Be Confirmed' if absent or vague.",
        },
        budget: {
          type: Type.STRING,
          description: "Confirmed budget, or 'To Be Confirmed' if absent or undecided.",
        },
        contentOwner: {
          type: Type.STRING,
          description:
            "Confirmed content owner/provider, or 'To Be Confirmed' if absent or unclear.",
        },
        unresolvedDecisions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Key decisions still open from unclear and missing items.",
        },
      },
      required: [
        "projectTitle",
        "overview",
        "scope",
        "features",
        "deliverables",
        "deadline",
        "budget",
        "contentOwner",
        "unresolvedDecisions",
      ],
    },
  },
  required: [
    "summary",
    "confirmed",
    "unclear",
    "missing",
    "questions",
    "draftBrief",
  ],
};

const SYSTEM_INSTRUCTION = `You are BriefReady, a senior product analyst and technical project scoping assistant.
Your job is to convert an unclear client project request into a structured, factual analysis and draft brief.

STRICT ANALYSIS RULES:
1. NEVER invent client requirements, page counts, features, technologies, budgets, or deadlines.
2. NEVER convert unclear/vague words (like "modern", "simple", "quickly", "ASAP", "user-friendly") into confirmed requirements.
3. Preserve the exact meaning of the original request without extrapolating.
4. For EVERY item in "confirmed":
   - "source" MUST be an exact, verbatim substring copied directly from the client's request (preserve spelling/case) that specifically names that item. Keep each "source" concise (e.g., "website", "landing page", "contact form", "About section") so individual phrases highlight cleanly without swallowing unrelated unclear words.
   - "explanation" must state why it is explicitly confirmed.
5. For EVERY item in "unclear":
   - "source" MUST be an exact, verbatim substring copied directly from the client's request (e.g., "modern", "quickly", "Content will be sent later", "Budget is still being decided").
   - "reason" must clearly explain why that wording is ambiguous, subjective, or incomplete.
6. For EVERY item in "missing":
   - Include only important project decisions genuinely absent or undecided in the request (e.g., Budget amount, Target deadline, Content owner/delivery date, Target audience, Hosting/deployment expectations, etc. when applicable).
   - Do NOT list items as missing if they were already explicitly provided.
7. For "questions":
   - Generate practical, specific clarification questions directly tied to the actual unclear and missing items.
   - Do NOT add irrelevant generic questions that do not apply to the request.
   - Avoid duplicate questions.
   - Prioritize accurately:
     - High: timeline/deadline, budget, core final deliverable/output expectations.
     - Medium: content ownership/delivery, feature priorities, page/section details, target audience.
     - Low: visual references, optional enhancements.
8. For "draftBrief":
   - Use CONFIRMED information ONLY.
   - If deadline, budget, or content owner is not explicitly confirmed with concrete details, set that field to exact string "To Be Confirmed".
   - If deliverables are not explicitly named beyond general items, keep deliverables strictly to confirmed items (or empty array if not specified).
   - List open ambiguities and missing decisions in "unresolvedDecisions".`;

export class AnalysisServiceError extends Error {
  readonly statusCode: number;
  readonly details?: string[];

  constructor(message: string, statusCode = 500, details?: string[]) {
    super(message);
    this.name = "AnalysisServiceError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  return { apiKey, model };
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

export function parseAndValidateBriefAnalysis(rawText: string): BriefAnalysis {
  if (!rawText || !rawText.trim()) {
    throw new AnalysisServiceError(
      "Gemini returned an empty response. Please retry.",
      502,
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(stripJsonFences(rawText));
  } catch {
    throw new AnalysisServiceError(
      "AI response was not valid JSON. Please retry the analysis.",
      502,
    );
  }

  const result = BriefAnalysisSchema.safeParse(parsedJson);
  if (!result.success) {
    throw new AnalysisServiceError(
      "AI response failed schema validation.",
      502,
      result.error.issues.map(
        (issue) => `${issue.path.join(".") || "root"}: ${issue.message}`,
      ),
    );
  }

  return result.data;
}

export async function analyzeProjectRequest(
  requestText: string,
): Promise<BriefAnalysis> {
  const { apiKey, model } = getGeminiConfig();

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new AnalysisServiceError(
      "Gemini is not configured. The project administrator needs to configure the server-side Gemini API key before analysis can run.",
      503,
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  let rawText: string | undefined;
  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Analyze the following client project request and return structured JSON matching the schema.\n\nCLIENT REQUEST:\n"""\n${requestText}\n"""`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: GEMINI_RESPONSE_SCHEMA,
      },
    });
    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== "STOP") {
      console.error("[analysis] Gemini stopped before completing output", { model, finishReason });
      throw new AnalysisServiceError(
        finishReason === "MAX_TOKENS"
          ? "The analysis was too long to complete. Try a shorter request."
          : "Gemini could not complete this analysis. Try rephrasing the request.",
        502,
      );
    }
    rawText = response.text;
  } catch (error) {
    if (error instanceof AnalysisServiceError) throw error;
    const message =
      error instanceof Error ? error.message : "Unknown Gemini API error";
    const status =
      typeof (error as { status?: unknown })?.status === "number"
        ? (error as { status: number }).status
        : 502;

    if (status === 401 || status === 403 || message.toLowerCase().includes("api key")) {
      throw new AnalysisServiceError(
        "Authentication with Google Gemini failed. Verify your GEMINI_API_KEY.",
        502,
      );
    }

    if (status === 429) {
      throw new AnalysisServiceError(
        "Gemini API rate limit or quota exceeded. Please wait a moment and retry.",
        429,
      );
    }

    console.error("[analysis] Gemini request failed", { model, status, errorName: error instanceof Error ? error.name : "UnknownError" });
    throw new AnalysisServiceError(
      "Gemini could not analyze this request. Please try again later.",
      502,
    );
  }

  return parseAndValidateBriefAnalysis(rawText ?? "");
}
