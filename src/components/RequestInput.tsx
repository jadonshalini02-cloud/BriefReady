"use client";

import { Loader2, RotateCcw, Sparkles, Wand2, AlertCircle } from "lucide-react";

interface RequestInputProps {
  value: string;
  onChange: (value: string) => void;
  onGenerate: () => void;
  onClear: () => void;
  onLoadSample: () => void;
  isLoading: boolean;
  validationError: string | null;
  maxLength?: number;
}

export function RequestInput({
  value,
  onChange,
  onGenerate,
  onClear,
  onLoadSample,
  isLoading,
  validationError,
  maxLength = 15000,
}: RequestInputProps) {
  const charCount = value.length;
  const isOverLimit = charCount > maxLength;

  return (
    <section
      aria-labelledby="request-input-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="request-input-heading"
            className="tk-title"
          >
            Client Project Request
          </h2>
          <p className="text-sm text-slate-500">
            Paste an email, chat message, or rough inquiry to extract facts, ambiguities, and missing decisions.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Tip: you can paste instructions from emails, chats or documents. Only what the text states is treated as confirmed.
          </p>
        </div>

        <button
          type="button"
          onClick={onLoadSample}
          disabled={isLoading}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Wand2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          Load Sample Request
        </button>
      </div>

      <div className="relative">
        <label htmlFor="client-request-textarea" className="sr-only">
          Client project request
        </label>
        <textarea
          id="client-request-textarea"
          rows={5}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={isLoading}
          placeholder="Paste your client's project request here..."
          aria-invalid={Boolean(validationError || isOverLimit)}
          aria-describedby={validationError ? "request-validation-error" : undefined}
          className={`w-full resize-y rounded-xl border bg-slate-50/50 px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition ${
            validationError || isOverLimit
              ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
              : "border-slate-200 focus:border-slate-400 focus:ring-slate-200"
          } disabled:cursor-not-allowed disabled:opacity-60`}
        />
      </div>

      {validationError && (
        <div
          id="request-validation-error"
          role="alert"
          className="mt-2.5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 text-xs">
          <span
            className={`font-medium ${
              isOverLimit ? "text-rose-600" : "text-slate-500"
            }`}
          >
            {charCount.toLocaleString()} / {maxLength.toLocaleString()} characters
          </span>
          <span className="hidden text-slate-300 sm:inline">|</span>
          <span className="hidden text-slate-400 sm:inline">
            Requests are not saved automatically. Export a project file to keep your work.
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClear}
            disabled={isLoading}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4 text-slate-500" aria-hidden="true" />
            Clear
          </button>

          <button
            type="button"
            onClick={onGenerate}
            disabled={isLoading || isOverLimit}
            className="inline-flex flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-initial"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Analyzing Request...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Generate Brief
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
