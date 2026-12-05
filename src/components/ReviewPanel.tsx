"use client";

import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import type { HighlightMetadata } from "@/lib/highlight";
import type {
  ConfirmedItem,
  MissingItem,
  Priority,
  UnclearItem,
} from "@/lib/schemas";

interface ReviewPanelProps {
  confirmed: ConfirmedItem[];
  unclear: UnclearItem[];
  missing: MissingItem[];
  selectedHighlightId?: string | null;
  onSelectHighlight: (meta: HighlightMetadata) => void;
}

function getPriorityBadgeClasses(priority: Priority): string {
  switch (priority) {
    case "High":
      return "border-rose-200 bg-rose-100 text-rose-800";
    case "Medium":
      return "border-amber-200 bg-amber-100 text-amber-800";
    case "Low":
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

export function ReviewPanel({
  confirmed,
  unclear,
  missing,
  selectedHighlightId,
  onSelectHighlight,
}: ReviewPanelProps) {
  return (
    <section aria-labelledby="review-panel-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2
            id="review-panel-heading"
            className="tk-title"
          >
            Requirements Review Panel
          </h2>
          <p className="text-sm text-slate-500">
            Confirmed facts are separated from vague wording and missing project decisions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* 1. CONFIRMED */}
        <div className="flex flex-col rounded-2xl border border-emerald-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/70 px-4 py-3 rounded-t-2xl">
            <div className="flex items-center gap-2">
              <CheckCircle2
                className="h-4 w-4 text-emerald-600"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-emerald-950">
                1. Confirmed
              </h3>
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              {confirmed.length}
            </span>
          </div>

          <div className="flex-1 space-y-2.5 p-4">
            {confirmed.length === 0 ? (
              <p className="text-sm text-slate-500">
                No explicit requirements could be confirmed without assumptions.
              </p>
            ) : (
              confirmed.map((item, idx) => {
                const id = `confirmed-${idx}`;
                const isSelected = selectedHighlightId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      onSelectHighlight({
                        id,
                        category: "confirmed",
                        label: item.text,
                        source: item.source,
                        explanation: item.explanation,
                      })
                    }
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200"
                        : "border-slate-200 bg-slate-50/50 hover:border-emerald-200 hover:bg-emerald-50/40"
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      {item.text}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      {item.explanation}
                    </p>
                    <p className="mt-2 text-xs text-emerald-800">
                      Source:{" "}
                      <span className="rounded bg-emerald-100/70 px-1.5 py-0.5 font-mono">
                        &ldquo;{item.source}&rdquo;
                      </span>
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* 2. UNCLEAR */}
        <div className="flex flex-col rounded-2xl border border-amber-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-amber-100 bg-amber-50/70 px-4 py-3 rounded-t-2xl">
            <div className="flex items-center gap-2">
              <HelpCircle
                className="h-4 w-4 text-amber-600"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-amber-950">
                2. Unclear
              </h3>
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              {unclear.length}
            </span>
          </div>

          <div className="flex-1 space-y-2.5 p-4">
            {unclear.length === 0 ? (
              <p className="text-sm text-slate-500">
                No ambiguous phrases detected.
              </p>
            ) : (
              unclear.map((item, idx) => {
                const id = `unclear-${idx}`;
                const isSelected = selectedHighlightId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      onSelectHighlight({
                        id,
                        category: "unclear",
                        label: item.text,
                        source: item.source,
                        explanation: item.reason,
                      })
                    }
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? "border-amber-400 bg-amber-50 ring-2 ring-amber-200"
                        : "border-slate-200 bg-slate-50/50 hover:border-amber-200 hover:bg-amber-50/40"
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      {item.text}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{item.reason}</p>
                    <p className="mt-2 text-xs text-amber-800">
                      Source:{" "}
                      <span className="rounded bg-amber-100/70 px-1.5 py-0.5 font-mono">
                        &ldquo;{item.source}&rdquo;
                      </span>
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* 3. MISSING */}
        <div className="flex flex-col rounded-2xl border border-rose-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-rose-100 bg-rose-50/70 px-4 py-3 rounded-t-2xl">
            <div className="flex items-center gap-2">
              <AlertTriangle
                className="h-4 w-4 text-rose-600"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-rose-950">
                3. Missing
              </h3>
            </div>
            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
              {missing.length}
            </span>
          </div>

          <div className="flex-1 space-y-2.5 p-4">
            {missing.length === 0 ? (
              <p className="text-sm text-slate-500">
                No critical missing decisions identified.
              </p>
            ) : (
              missing.map((item, idx) => (
                <div
                  key={`missing-${idx}`}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {item.field}
                    </p>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getPriorityBadgeClasses(
                        item.priority,
                      )}`}
                    >
                      {item.priority}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{item.reason}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
