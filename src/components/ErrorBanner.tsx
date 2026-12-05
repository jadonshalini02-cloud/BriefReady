"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorBannerProps {
  title?: string;
  message: string;
  details?: string[];
  onRetry?: () => void;
  isRetrying?: boolean;
}

export function ErrorBanner({
  title = "Analysis Failed",
  message,
  details,
  onRetry,
  isRetrying = false,
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-950 shadow-xs"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-rose-950">{title}</h3>
            <p className="text-sm text-rose-800">{message}</p>
            {details && details.length > 0 && (
              <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-rose-700">
                {details.map((detail, idx) => (
                  <li key={idx}>{detail}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-800 shadow-xs transition hover:bg-rose-100/70 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRetrying ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
