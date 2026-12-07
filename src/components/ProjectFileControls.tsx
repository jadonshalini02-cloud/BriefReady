"use client";

import { useRef } from "react";
import { z } from "zod";
import { BriefAnalysisSchema, DraftBriefSchema, type BriefAnalysis, type DraftBrief } from "@/lib/schemas";
import { formatBriefForCopy } from "@/lib/format-export";

const ProjectFileSchema = z.object({
  version: z.literal(1),
  requestText: z.string().max(15000),
  analyzedText: z.string().max(15000),
  analysis: BriefAnalysisSchema,
  brief: DraftBriefSchema,
  answers: z.record(z.string().max(10000)).default({}),
});
export type ProjectFile = z.infer<typeof ProjectFileSchema>;

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function ProjectFileControls({ requestText, analyzedText, analysis, brief, answers, onOpen, onMessage }: {
  requestText: string; analyzedText: string; analysis: BriefAnalysis | null; brief: DraftBrief | null;
  answers: Record<string, string>; onOpen: (project: ProjectFile) => boolean; onMessage: (message: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const filename = (brief?.projectTitle || "project-brief").replace(/[^a-z0-9_-]+/gi, "-").replace(/^-|-$/g, "").slice(0, 80) || "project-brief";
  const button = "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50";
  return <section aria-label="Project files" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="tk-title">Project files</h2><p className="text-sm text-slate-600">Save and reopen a file on your device. Projects are not synced or saved automatically.</p></div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => fileRef.current?.click()}>Open project</button>
        <input ref={fileRef} type="file" accept=".json,application/json" className="sr-only" aria-label="Open project file" onChange={async (event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (!file) return;
          if (file.size > 1_000_000) { onMessage("Project file is too large."); return; }
          try {
            const project = ProjectFileSchema.parse(JSON.parse(await file.text()));
            if (onOpen(project)) onMessage("Project opened from your device.");
          } catch { onMessage("This is not a valid BriefReady project file."); }
        }} />
        <button type="button" className={button} disabled={!analysis || !brief} onClick={() => {
          if (!analysis || !brief) return;
          download(`${filename}.briefready.json`, JSON.stringify({ version: 1, requestText, analyzedText, analysis, brief, answers }, null, 2), "application/json");
          onMessage("Project file downloaded. Keep it to reopen your work.");
        }}>Save project file</button>
        <button type="button" className={button} disabled={!brief} onClick={() => brief && download(`${filename}.txt`, formatBriefForCopy(brief), "text/plain;charset=utf-8")}>Export TXT</button>
        <button type="button" className={button} disabled={!brief} onClick={() => window.print()}>Print / Save PDF</button>
      </div>
    </div>
  </section>;
}
