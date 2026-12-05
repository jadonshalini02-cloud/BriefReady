"use client";

import { FileText } from "lucide-react";

interface HeaderProps {
  hasResults?: boolean;
}

const navLinkClass =
  "flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900";

export function Header({ hasResults = false }: HeaderProps) {
  return (
    <aside className="border-b border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[260px] lg:flex-col lg:overflow-y-auto lg:border-r lg:border-b-0">
      <div className="flex items-center justify-between gap-4 px-5 py-4 lg:px-7 lg:pt-8 lg:pb-6">
        <a href="#top" className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="leading-tight">
            <span className="tk-display block text-2xl text-slate-900">
              Brief<em className="italic text-violet-600">Ready</em>
            </span>
            <span className="block text-xs text-slate-500">Clear requirements. Better projects.</span>
          </span>
        </a>
      </div>

      <nav aria-label="Primary" className="flex gap-1 overflow-x-auto px-4 pb-3 lg:flex-col lg:overflow-visible lg:px-4 lg:pb-0">
        <p className="tk-eyebrow hidden px-3.5 pt-2 pb-2 lg:block">Workspace</p>
        <a href="#top" className="flex items-center gap-3 whitespace-nowrap rounded-xl bg-violet-600 px-3.5 py-2.5 text-sm font-medium text-white shadow-sm">
          Analyze request
        </a>
        {hasResults ? (
          <>
            <a href="#review" className={navLinkClass}>Review</a>
            <a href="#questions" className={navLinkClass}>Questions</a>
            <a href="#brief" className={navLinkClass}>Brief</a>
          </>
        ) : (
          <>
            <span aria-disabled="true" className={`${navLinkClass} cursor-not-allowed opacity-50 hover:bg-transparent`}>Review</span>
            <span aria-disabled="true" className={`${navLinkClass} cursor-not-allowed opacity-50 hover:bg-transparent`}>Questions</span>
            <span aria-disabled="true" className={`${navLinkClass} cursor-not-allowed opacity-50 hover:bg-transparent`}>Brief</span>
          </>
        )}

        <p className="tk-eyebrow hidden px-3.5 pt-6 pb-2 lg:block">General</p>
        <a href="#how-it-works" className={navLinkClass}>How it works</a>
      </nav>

      <div className="hidden p-4 pt-auto lg:mt-auto lg:block">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-700 to-violet-900 p-5 text-white shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-200">AI-powered analysis</p>
          <p className="tk-display mt-2 text-2xl text-white">
            Every label <em className="italic text-peach-300">traces back</em> to the request.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-violet-100">
            Powered by Gemini. Requests are analyzed transiently and never stored permanently.
          </p>
        </div>
      </div>
    </aside>
  );
}
