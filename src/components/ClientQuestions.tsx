"use client";

import { Check, Copy, MessageCircleQuestion } from "lucide-react";
import { groupQuestionsByPriority } from "@/lib/format-export";
import type { Priority, QuestionItem } from "@/lib/schemas";

interface ClientQuestionsProps {
  questions: QuestionItem[];
  onCopyQuestions: () => void;
  copied: boolean;
  answers: Record<string, string>;
  onAnswerChange: (question: string, value: string) => void;
  onQuestionChange: (index: number, value: string) => void;
  onReanalyze: () => void;
  isLoading: boolean;
}

const PRIORITY_SECTIONS: Array<{
  key: Priority;
  label: string;
  badgeClass: string;
  borderClass: string;
}> = [
  {
    key: "High",
    label: "HIGH PRIORITY",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    borderClass: "border-l-rose-400",
  },
  {
    key: "Medium",
    label: "MEDIUM PRIORITY",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    borderClass: "border-l-amber-400",
  },
  {
    key: "Low",
    label: "LOW PRIORITY",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    borderClass: "border-l-slate-300",
  },
];

export function ClientQuestions({
  questions,
  onCopyQuestions,
  copied,
  answers,
  onAnswerChange,
  onQuestionChange,
  onReanalyze,
  isLoading,
}: ClientQuestionsProps) {
  const grouped = groupQuestionsByPriority(questions);

  return (
    <section
      aria-labelledby="client-questions-heading"
      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex flex-col items-start gap-4">
        <div className="flex items-start gap-2.5">
          <MessageCircleQuestion
            className="mt-0.5 h-5 w-5 shrink-0 text-slate-700"
            aria-hidden="true"
          />
          <div>
            <h2
              id="client-questions-heading"
              className="tk-title"
            >
              Questions to clarify
            </h2>
            <p className="text-sm text-slate-500">
              Prioritized follow-up questions generated from missing and unclear points.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCopyQuestions}
          disabled={questions.length === 0}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Copied Questions
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Copy Questions
            </>
          )}
        </button>
      </div>

      <button type="button" onClick={onReanalyze} disabled={isLoading || !Object.values(answers).some((answer) => answer.trim())} className="mb-4 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50">Update analysis with answers</button>
      {questions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-sm text-slate-500">
          No clarification questions needed for this request.
        </div>
      ) : (
        <div className="space-y-5">
          {PRIORITY_SECTIONS.map(({ key, label, badgeClass, borderClass }) => {
            const items = grouped[key];
            if (items.length === 0) return null;

            return (
              <div key={key} className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wider ${badgeClass}`}
                  >
                    {label}
                  </span>
                  <span className="text-xs text-slate-400">
                    {items.length} {items.length === 1 ? "question" : "questions"}
                  </span>
                </div>

                <ul className="space-y-2">
                  {items.map((item, idx) => (
                    <li
                      key={`${key}-${idx}`}
                      className={`rounded-xl border border-slate-200 border-l-4 ${borderClass} bg-slate-50/50 px-4 py-3`}
                    >
                      <label className="sr-only" htmlFor={`question-${key}-${idx}`}>Edit question</label>
                      <textarea id={`question-${key}-${idx}`} rows={2} value={item.question} onChange={(event) => onQuestionChange(questions.indexOf(item), event.target.value)} className="w-full resize-y rounded-lg border border-slate-200 bg-white p-2 text-sm font-medium text-slate-900" />
                      <label className="mt-2 block text-xs font-medium text-slate-600" htmlFor={`answer-${key}-${idx}`}>Client answer</label>
                      <textarea id={`answer-${key}-${idx}`} rows={2} value={answers[item.question] ?? ""} onChange={(event) => onAnswerChange(item.question, event.target.value)} placeholder="Add the client’s answer" className="mt-1 w-full resize-y rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-900" />
                      <p className="mt-1 text-xs text-slate-500">
                        Related to:{" "}
                        <span className="font-medium text-slate-700">
                          {item.relatedTo}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
