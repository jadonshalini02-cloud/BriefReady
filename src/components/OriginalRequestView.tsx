"use client";

import { useMemo } from "react";
import { CheckCircle2, HelpCircle, Info, X } from "lucide-react";
import {
  buildHighlightedSegments,
  type HighlightMetadata,
} from "@/lib/highlight";
import type { ConfirmedItem, UnclearItem } from "@/lib/schemas";

interface OriginalRequestViewProps {
  originalText: string;
  summary: string;
  confirmed: ConfirmedItem[];
  unclear: UnclearItem[];
  selectedHighlight: HighlightMetadata | null;
  onSelectHighlight: (meta: HighlightMetadata | null) => void;
}

export function OriginalRequestView({
  originalText,
  summary,
  confirmed,
  unclear,
  selectedHighlight,
  onSelectHighlight,
}: OriginalRequestViewProps) {
  const segments = useMemo(
    () => buildHighlightedSegments(originalText, confirmed, unclear),
    [originalText, confirmed, unclear],
  );

  return (
    <section
      aria-labelledby="original-request-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="original-request-heading"
            className="tk-title"
          >
            Original Request Analysis
          </h2>
          <p className="text-sm text-slate-500">
            Click any highlighted phrase to inspect its classification and reasoning. Missing items are absent from the text and listed in the Review Panel.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-emerald-300 bg-emerald-100" />
            Confirmed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-amber-300 bg-amber-100" />
            Unclear
          </span>
        </div>
      </div>

      {summary && (
        <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            AI Summary
          </p>
          <p className="mt-1 text-sm text-slate-800">{summary}</p>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 text-base leading-8 text-slate-800 whitespace-pre-wrap">
        {segments.map((segment, index) => {
          if (segment.category === "plain" || !segment.meta) {
            return <span key={index}>{segment.text}</span>;
          }

          const isSelected = selectedHighlight?.id === segment.meta.id;
          const isConfirmed = segment.category === "confirmed";

          return (
            <button
              key={`${segment.meta.id}-${index}`}
              type="button"
              onClick={() =>
                onSelectHighlight(isSelected ? null : segment.meta ?? null)
              }
              title={`Click to inspect: ${segment.meta.label}`}
              className={`mx-0.5 inline rounded-md border px-1.5 py-0.5 text-left font-medium transition focus:outline-none focus:ring-2 ${
                isConfirmed
                  ? isSelected
                    ? "border-emerald-500 bg-emerald-200 text-emerald-950 ring-2 ring-emerald-400"
                    : "border-emerald-300 bg-emerald-100/90 text-emerald-900 hover:bg-emerald-200/80 focus:ring-emerald-400"
                  : isSelected
                    ? "border-amber-500 bg-amber-200 text-amber-950 ring-2 ring-amber-400"
                    : "border-amber-300 bg-amber-100/90 text-amber-900 hover:bg-amber-200/80 focus:ring-amber-400"
              }`}
            >
              {segment.text}
            </button>
          );
        })}
      </div>

      {selectedHighlight ? (
        <div
          role="region"
          aria-live="polite"
          aria-label="Selected phrase details"
          className={`mt-4 rounded-xl border p-4 transition ${
            selectedHighlight.category === "confirmed"
              ? "border-emerald-200 bg-emerald-50/70"
              : "border-amber-200 bg-amber-50/70"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {selectedHighlight.category === "confirmed" ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <HelpCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
              )}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                      selectedHighlight.category === "confirmed"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {selectedHighlight.category === "confirmed"
                      ? "Confirmed Requirement"
                      : "Unclear Wording"}
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    {selectedHighlight.label}
                  </span>
                </div>

                <p className="text-sm text-slate-700">
                  <span className="font-medium text-slate-900">
                    {selectedHighlight.category === "confirmed"
                      ? "Explanation: "
                      : "Why it is unclear: "}
                  </span>
                  {selectedHighlight.explanation}
                </p>

                <p className="text-xs text-slate-600">
                  <span className="font-medium text-slate-700">
                    Original source wording:{" "}
                  </span>
                  <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-slate-800">
                    &ldquo;{selectedHighlight.source}&rdquo;
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectHighlight(null)}
              aria-label="Close phrase details"
              className="rounded-lg p-1 text-slate-500 transition hover:bg-white/70 hover:text-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>
            Tip: Click any green or amber highlight above to view its explanation and source wording.
          </span>
        </div>
      )}
    </section>
  );
}
