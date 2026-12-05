import assert from "node:assert/strict";
import {
  formatBriefForCopy,
  formatQuestionsForCopy,
  groupQuestionsByPriority,
} from "../src/lib/format-export";
import {
  AnalysisServiceError,
  analyzeProjectRequest,
  getGeminiConfig,
  parseAndValidateBriefAnalysis,
} from "../src/lib/gemini";
import { buildHighlightedSegments } from "../src/lib/highlight";
import { SAMPLE_REQUEST } from "../src/lib/sample-request";
import { AnalyzeRequestSchema, type BriefAnalysis } from "../src/lib/schemas";

function testRequestValidation() {
  const empty = AnalyzeRequestSchema.safeParse({ requestText: "   " });
  assert.equal(empty.success, false, "Empty/whitespace request should fail");

  const tooLong = AnalyzeRequestSchema.safeParse({
    requestText: "a".repeat(15001),
  });
  assert.equal(tooLong.success, false, "Overlong request should fail");

  const valid = AnalyzeRequestSchema.safeParse({
    requestText: `  ${SAMPLE_REQUEST}  `,
  });
  assert.equal(valid.success, true, "Sample request should pass validation");
  if (valid.success) {
    assert.equal(valid.data.requestText, SAMPLE_REQUEST);
  }
}

function testZodAndJsonParsing() {
  const samplePayload: BriefAnalysis = {
    summary:
      "The client wants a website featuring a landing page with a contact form and an About section, while content and budget remain undecided.",
    confirmed: [
      {
        text: "Website",
        source: "website",
        explanation: "Explicitly requested as the core project.",
      },
      {
        text: "Landing page",
        source: "landing page",
        explanation: "Explicitly specified as the page type.",
      },
      {
        text: "Contact form",
        source: "contact form",
        explanation: "Explicitly requested feature.",
      },
      {
        text: "About section",
        source: "About section",
        explanation: "Explicitly requested section.",
      },
    ],
    unclear: [
      {
        text: "Modern",
        source: "modern",
        reason: "No design references, brand guidelines, or style direction given.",
      },
      {
        text: "Quickly",
        source: "quickly",
        reason: "No target launch date or timeline range is provided.",
      },
    ],
    missing: [
      {
        field: "Budget Amount",
        reason: "Client stated budget is still being decided.",
        priority: "High",
      },
      {
        field: "Deadline",
        reason: "No concrete launch date provided beyond 'quickly'.",
        priority: "High",
      },
      {
        field: "Content Owner & Delivery Date",
        reason: "Content will be sent later, but owner and date are unspecified.",
        priority: "Medium",
      },
    ],
    questions: [
      {
        question: "What is your expected delivery deadline or target launch window?",
        priority: "High",
        relatedTo: "Deadline / Quickly",
      },
      {
        question: "What budget range have you allocated for this project?",
        priority: "High",
        relatedTo: "Budget Amount",
      },
      {
        question: "Who will provide the written copy and images, and when will they be ready?",
        priority: "Medium",
        relatedTo: "Content Owner & Delivery Date",
      },
      {
        question: "Do you have any reference websites that reflect what 'modern' means to you?",
        priority: "Low",
        relatedTo: "Modern",
      },
    ],
    draftBrief: {
      projectTitle: "Landing Page Website",
      overview:
        "Create a website landing page including an About section and a contact form.",
      scope: ["Website", "Landing page"],
      features: ["Contact form", "About section"],
      deliverables: ["Landing page with About section and contact form"],
      deadline: "To Be Confirmed",
      budget: "To Be Confirmed",
      contentOwner: "To Be Confirmed",
      unresolvedDecisions: [
        "Define 'modern' visual style",
        "Confirm target timeline ('quickly')",
        "Confirm budget range",
        "Confirm content owner and delivery schedule",
      ],
    },
  };

  // Should accept fenced JSON too
  const parsed = parseAndValidateBriefAnalysis(
    "```json\n" + JSON.stringify(samplePayload) + "\n```",
  );
  assert.equal(parsed.confirmed.length, 4);
  assert.equal(parsed.draftBrief.budget, "To Be Confirmed");

  // Invalid JSON should throw AnalysisServiceError 502
  assert.throws(
    () => parseAndValidateBriefAnalysis("{not valid json"),
    (err: unknown) =>
      err instanceof AnalysisServiceError && err.statusCode === 502,
  );

  // Schema failure should throw AnalysisServiceError with details
  assert.throws(
    () =>
      parseAndValidateBriefAnalysis(
        JSON.stringify({
          ...samplePayload,
          missing: [{ field: "Budget", reason: "Missing", priority: "Urgent" }],
        }),
      ),
    (err: unknown) =>
      err instanceof AnalysisServiceError &&
      err.statusCode === 502 &&
      Array.isArray(err.details) &&
      err.details.length > 0,
  );
}

function testHighlighting() {
  const segments = buildHighlightedSegments(
    SAMPLE_REQUEST,
    [
      {
        text: "Website",
        source: "Build a modern website",
        explanation: "Core deliverable",
      },
      {
        text: "Landing page",
        source: "landing page",
        explanation: "Explicitly named",
      },
      {
        text: "Contact form",
        source: "contact form",
        explanation: "Explicitly named",
      },
      {
        text: "About section",
        source: "About section",
        explanation: "Explicitly named",
      },
    ],
    [
      {
        text: "Modern",
        source: "modern",
        reason: "Subjective design adjective",
      },
      {
        text: "Quickly",
        source: "quickly",
        reason: "Vague timeline",
      },
    ],
  );

  // Reconstructed text must match original request verbatim
  const reconstructed = segments.map((s) => s.text).join("");
  assert.equal(reconstructed, SAMPLE_REQUEST);

  // Specific unclear spans must not be swallowed by overlapping confirmed span
  const modernSegment = segments.find((s) => s.text === "modern");
  assert.equal(modernSegment?.category, "unclear");

  const quicklySegment = segments.find((s) => s.text === "quickly");
  assert.equal(quicklySegment?.category, "unclear");

  const landingSegment = segments.find((s) => s.text === "landing page");
  assert.equal(landingSegment?.category, "confirmed");
}

function testExportFormatters() {
  const briefText = formatBriefForCopy({
    projectTitle: "Landing Page Website",
    overview: "Build a landing page.",
    scope: ["Landing page"],
    features: ["Contact form", "About section"],
    deliverables: [],
    deadline: "To Be Confirmed",
    budget: "$3,500",
    contentOwner: "To Be Confirmed",
    unresolvedDecisions: ["Confirm launch date"],
  });

  assert.match(briefText, /PROJECT BRIEF: Landing Page Website/);
  assert.match(briefText, /- Deadline: To Be Confirmed/);
  assert.match(briefText, /- Budget: \$3,500/);
  assert.match(briefText, /- Contact form/);

  const questionsText = formatQuestionsForCopy([
    { question: "Low Q?", priority: "Low", relatedTo: "Style" },
    { question: "High Q?", priority: "High", relatedTo: "Budget" },
  ]);

  const highIdx = questionsText.indexOf("HIGH PRIORITY");
  const lowIdx = questionsText.indexOf("LOW PRIORITY");
  assert.ok(highIdx !== -1 && lowIdx !== -1 && highIdx < lowIdx);
  assert.equal(questionsText.includes("MEDIUM PRIORITY"), false);

  const grouped = groupQuestionsByPriority([
    { question: "High Q?", priority: "High", relatedTo: "Budget" },
  ]);
  assert.equal(grouped.High.length, 1);
  assert.equal(grouped.Medium.length, 0);
}

async function testGeminiConfigAndMissingKeyError() {
  const prevKey = process.env.GEMINI_API_KEY;
  const prevModel = process.env.GEMINI_MODEL;

  try {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;

    const defaultCfg = getGeminiConfig();
    assert.equal(defaultCfg.model, "gemini-2.5-flash");

    process.env.GEMINI_MODEL = "gemini-2.5-pro";
    assert.equal(getGeminiConfig().model, "gemini-2.5-pro");

    await assert.rejects(
      () => analyzeProjectRequest(SAMPLE_REQUEST),
      (err: unknown) =>
        err instanceof AnalysisServiceError &&
        err.statusCode === 500 &&
        err.message ===
          "Gemini API key is not configured. Please configure it in .env.local.",
    );
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    else delete process.env.GEMINI_API_KEY;

    if (prevModel !== undefined) process.env.GEMINI_MODEL = prevModel;
    else delete process.env.GEMINI_MODEL;
  }
}

async function run() {
  testRequestValidation();
  testZodAndJsonParsing();
  testHighlighting();
  testExportFormatters();
  await testGeminiConfigAndMissingKeyError();
  console.log("All BriefReady tests passed.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
