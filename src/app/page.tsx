"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Sparkles } from "lucide-react";
import { AnalysisSkeleton } from "@/components/AnalysisSkeleton";
import { ClientQuestions } from "@/components/ClientQuestions";
import { EditableBrief } from "@/components/EditableBrief";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Header } from "@/components/Header";
import { OriginalRequestView } from "@/components/OriginalRequestView";
import { RequestInput } from "@/components/RequestInput";
import { ProjectFileControls } from "@/components/ProjectFileControls";
import { StatsRow } from "@/components/StatsRow";
import { ReviewPanel } from "@/components/ReviewPanel";
import {
  formatBriefForCopy,
  formatQuestionsForCopy,
} from "@/lib/format-export";
import type { HighlightMetadata } from "@/lib/highlight";
import { SAMPLE_REQUEST } from "@/lib/sample-request";
import {
  BriefAnalysisSchema,
  type BriefAnalysis,
  type DraftBrief,
} from "@/lib/schemas";

interface ApiErrorState {
  message: string;
  details?: string[];
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function HomePage() {
  const [requestText, setRequestText] = useState("");
  const [analyzedText, setAnalyzedText] = useState("");
  const [analysis, setAnalysis] = useState<BriefAnalysis | null>(null);
  const [editableBrief, setEditableBrief] = useState<DraftBrief | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [selectedHighlight, setSelectedHighlight] =
    useState<HighlightMetadata | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<ApiErrorState | null>(null);

  const [todayLabel, setTodayLabel] = useState("");
  useEffect(() => {
    setTodayLabel(
      new Date()
        .toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })
        .replace(",", " ·")
        .toUpperCase(),
    );
  }, []);

  const [copiedTarget, setCopiedTarget] = useState<"brief" | "questions" | null>(
    null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!copiedTarget) return;
    const timer = window.setTimeout(() => {
      setCopiedTarget(null);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [copiedTarget]);

  const isBriefEdited = useMemo(() => {
    if (!analysis || !editableBrief) return false;
    return (
      JSON.stringify(analysis.draftBrief) !== JSON.stringify(editableBrief)
    );
  }, [analysis, editableBrief]);

  const handleAnalyze = useCallback(async (withAnswers = false) => {
    const answerText = withAnswers ? Object.entries(answers).filter(([, value]) => value.trim()).map(([question, value]) => `Question: ${question}\nClient answer: ${value.trim()}`).join("\n\n") : "";
    const trimmed = [requestText.trim(), answerText && `Client clarifications:\n${answerText}`].filter(Boolean).join("\n\n");
    if (analysis && isBriefEdited && !window.confirm("This will replace your current brief edits. Save a project file first if you want to keep them. Continue?")) return;
    if (!trimmed) {
      setValidationError(
        "Please paste a client project request before generating a brief.",
      );
      return;
    }

    if (trimmed.length > 15000) {
      setValidationError(
        "Project request is too long (maximum 15,000 characters).",
      );
      return;
    }

    setValidationError(null);
    setApiError(null);
    setIsLoading(true);
    setSelectedHighlight(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestText: trimmed }),
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error(
          `The analysis service returned an unexpected response (HTTP ${response.status}). Please try again or contact the project administrator.`, 
        );
      }

      if (!response.ok) {
        const errPayload = payload as {
          error?: string;
          details?: string[];
        };
        setApiError({
          message:
            errPayload?.error ||
            `Request failed with status ${response.status}.`,
          details: Array.isArray(errPayload?.details)
            ? errPayload.details
            : undefined,
        });
        return;
      }

      const parsed = BriefAnalysisSchema.safeParse(payload);
      if (!parsed.success) {
        setApiError({
          message:
            "The AI response did not match the expected structured brief format.",
          details: parsed.error.issues.map(
            (issue) => `${issue.path.join(".") || "root"}: ${issue.message}`,
          ),
        });
        return;
      }

      const additionalSections = ["Goals and Objectives", "Target Audience", "Non-Functional Requirements", "Technology Preferences", "Unclear Requirements", "Missing Information", "Next Steps"].map((title) => ({ title, content: title === "Unclear Requirements" ? parsed.data.unclear.map((item) => `${item.text}: ${item.reason}`).join("\n") || "To Be Confirmed" : title === "Missing Information" ? parsed.data.missing.map((item) => `${item.field}: ${item.reason}`).join("\n") || "To Be Confirmed" : "To Be Confirmed" }));
      const result = { ...parsed.data, draftBrief: { ...parsed.data.draftBrief, additionalSections } };
      if (withAnswers) setRequestText(trimmed);
      setAnalyzedText(trimmed);
      setAnalysis(result);
      setEditableBrief(result.draftBrief);
      setAnswers({});
    } catch (error) {
      const rawMessage =
        error instanceof Error ? error.message : "";
      const isNetworkFailure =
        error instanceof TypeError ||
        rawMessage.toLowerCase().includes("failed to fetch");
      setApiError({
        message: isNetworkFailure
          ? "Unable to reach the backend API (/api/analyze). Ensure the Next.js server is running and try again."
          : rawMessage ||
            "Network error while analyzing the request. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [requestText, answers, analysis, isBriefEdited]);

  const handleLoadSample = useCallback(() => {
    setRequestText(SAMPLE_REQUEST);
    setValidationError(null);
    setApiError(null);
  }, []);

  const handleClear = useCallback(() => {
    if ((analysis || requestText.trim()) && !window.confirm("Clear this workspace? Save a project file first if you want to keep your work.")) return;
    setRequestText("");
    setAnalyzedText("");
    setAnalysis(null);
    setEditableBrief(null);
    setAnswers({});
    setSelectedHighlight(null);
    setValidationError(null);
    setApiError(null);
    setCopiedTarget(null);
    setToastMessage(null);
  }, [analysis, requestText]);

  const handleCopyBrief = useCallback(async () => {
    if (!editableBrief) return;
    const text = formatBriefForCopy(editableBrief);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedTarget("brief");
      setToastMessage("Project brief copied to clipboard.");
    } else {
      setToastMessage("Unable to access clipboard. Please copy manually.");
    }
  }, [editableBrief]);

  const handleCopyQuestions = useCallback(async () => {
    if (!analysis) return;
    const text = formatQuestionsForCopy(analysis.questions);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedTarget("questions");
      setToastMessage("Clarification questions copied to clipboard.");
    } else {
      setToastMessage("Unable to access clipboard. Please copy manually.");
    }
  }, [analysis]);

  const handleResetBriefEdits = useCallback(() => {
    if (!analysis) return;
    setEditableBrief(analysis.draftBrief);
    setToastMessage("Editable brief reset to AI-generated draft.");
  }, [analysis]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="print-brief">{editableBrief ? formatBriefForCopy(editableBrief) : ""}</div>
      <Header hasResults={Boolean(analysis && editableBrief)} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="space-y-6 px-4 py-6 sm:px-6 lg:py-8 lg:pl-[300px] lg:pr-10">
        <section id="top" aria-labelledby="hero-heading" className="scroll-mt-24 pt-2">
          <p className="tk-eyebrow">{todayLabel || "\u00a0"}</p>
          <h1 id="hero-heading" className="tk-display mt-3 max-w-3xl text-5xl sm:text-6xl">
            Turn unclear requests into <em className="italic text-violet-600">crystal-clear</em> project briefs.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            Understand what your client really needs, identify missing details and create a structured brief before development begins.
          </p>
        </section>

        <ProjectFileControls requestText={requestText} analyzedText={analyzedText} analysis={analysis} brief={editableBrief} answers={answers} onMessage={setToastMessage} onOpen={(project) => {
          if ((requestText || analysis) && !window.confirm("Opening a project will replace the current workspace. Continue?")) return false;
          setRequestText(project.requestText); setAnalyzedText(project.analyzedText); setAnalysis(project.analysis); setEditableBrief(project.brief); setAnswers(project.answers); setApiError(null); setValidationError(null); setSelectedHighlight(null);
          return true;
        }} />

        <StatsRow
          confirmed={analysis ? analysis.confirmed.length : null}
          unclear={analysis ? analysis.unclear.length : null}
          missing={analysis ? analysis.missing.length : null}
          questions={analysis ? analysis.questions.length : null}
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
        <RequestInput
          value={requestText}
          onChange={(val) => {
            setRequestText(val);
            if (validationError && val.trim()) {
              setValidationError(null);
            }
          }}
          onGenerate={() => handleAnalyze()}
          onClear={handleClear}
          onLoadSample={handleLoadSample}
          isLoading={isLoading}
          validationError={validationError}
        />
          </div>

          <aside
            aria-labelledby="legend-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2 id="legend-heading" className="tk-title">How to read results</h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                <span><strong className="font-semibold text-slate-900">Confirmed</strong> — stated explicitly in the request.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                <span><strong className="font-semibold text-slate-900">Unclear</strong> — vague or subjective wording that needs a definition.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500" aria-hidden="true" />
                <span><strong className="font-semibold text-slate-900">Missing</strong> — decisions the request does not settle.</span>
              </li>
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-slate-500">
              BriefReady does not treat unclear or missing items as requirements. Only confirmed items appear in the brief.
            </p>
          </aside>
        </div>

        {apiError && (
          <ErrorBanner
            message={apiError.message}
            details={apiError.details}
            onRetry={() => handleAnalyze()}
            isRetrying={isLoading}
          />
        )}

        {isLoading && <AnalysisSkeleton />}

        {!isLoading && analysis && editableBrief && (
          <div className="space-y-5">
            <div id="analysis">
              <OriginalRequestView
                originalText={analyzedText}
                summary={analysis.summary}
                confirmed={analysis.confirmed}
                unclear={analysis.unclear}
                selectedHighlight={selectedHighlight}
                onSelectHighlight={setSelectedHighlight}
              />
            </div>

            <div id="review">
              <ReviewPanel
                confirmed={analysis.confirmed}
                unclear={analysis.unclear}
                missing={analysis.missing}
                selectedHighlightId={selectedHighlight?.id}
                onSelectHighlight={setSelectedHighlight}
              />
            </div>

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
              <div id="questions" className="scroll-mt-24 lg:col-span-1">
                <ClientQuestions
                  questions={analysis.questions}
                  onCopyQuestions={handleCopyQuestions}
                  copied={copiedTarget === "questions"}
                  answers={answers}
                  isLoading={isLoading}
                  onAnswerChange={(question, value) => setAnswers((current) => ({ ...current, [question]: value }))}
                  onQuestionChange={(index, value) => {
                    const oldQuestion = analysis.questions[index].question;
                    setAnalysis({ ...analysis, questions: analysis.questions.map((question, i) => i === index ? { ...question, question: value } : question) });
                    setAnswers((current) => { const next = { ...current }; if (oldQuestion in next) { next[value] = next[oldQuestion]; delete next[oldQuestion]; } return next; });
                  }}
                  onReanalyze={() => handleAnalyze(true)}
                />
              </div>

              <div id="brief" className="scroll-mt-24 lg:col-span-2">
                <EditableBrief
                  brief={editableBrief}
                  isEdited={isBriefEdited}
                  onChange={setEditableBrief}
                  onResetEdits={handleResetBriefEdits}
                  onCopyBrief={handleCopyBrief}
                  copied={copiedTarget === "brief"}
                />
              </div>
            </div>
          </div>
        )}

        {!isLoading && !analysis && !apiError && (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="tk-title mt-3">
              Ready to clarify your next client request
            </h2>
            <p className="mx-auto mt-1 max-w-xl text-sm text-slate-500">
              Paste a client message above or click{" "}
              <span className="font-medium text-slate-700">
                Load Sample Request
              </span>{" "}
              to see how BriefReady separates confirmed requirements from unclear wording and missing decisions.
            </p>
          </section>
        )}
        <section
          id="how-it-works"
          aria-labelledby="how-it-works-heading"
          className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id="how-it-works-heading" className="tk-title">
            How it works
          </h2>
          <ol className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Paste the request", "Add the client's email, chat message or document text."],
              ["Review the analysis", "See what is confirmed, what is unclear and what is missing."],
              ["Ask the client", "Copy the prioritized questions and send them to your client."],
              ["Edit and copy the brief", "Refine the draft, then copy the confirmed brief."],
            ].map(([title, body], idx) => (
              <li key={title} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-800">
                  {idx + 1}
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-900">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{body}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
