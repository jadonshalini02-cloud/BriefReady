"use client";

export function AnalysisSkeleton() {
  return (
    <div
      role="status"
      aria-label="Analyzing project request"
      className="space-y-6 animate-pulse"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="h-5 w-48 rounded bg-slate-200" />
        <div className="mt-2 h-4 w-80 max-w-full rounded bg-slate-100" />
        <div className="mt-4 h-24 w-full rounded-xl bg-slate-100" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((col) => (
          <div
            key={col}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="h-5 w-32 rounded bg-slate-200" />
            <div className="mt-4 space-y-3">
              <div className="h-16 rounded-xl bg-slate-100" />
              <div className="h-16 rounded-xl bg-slate-100" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-72 rounded-2xl border border-slate-200 bg-white p-6" />
        <div className="h-72 rounded-2xl border border-slate-200 bg-white p-6" />
      </div>
      <span className="sr-only">Analyzing project request with Gemini AI...</span>
    </div>
  );
}
