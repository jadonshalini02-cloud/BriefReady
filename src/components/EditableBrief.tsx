"use client";

import { useState } from "react";
import { Check, Copy, FileCheck2, Plus, RotateCcw, Trash2 } from "lucide-react";
import type { DraftBrief } from "@/lib/schemas";

interface EditableBriefProps {
  brief: DraftBrief;
  isEdited: boolean;
  onChange: (updated: DraftBrief) => void;
  onResetEdits: () => void;
  onCopyBrief: () => void;
  copied: boolean;
}

interface EditableListSectionProps {
  label: string;
  items: string[];
  placeholder: string;
  emptyHint: string;
  onChange: (items: string[]) => void;
}

function EditableListSection({
  label,
  items,
  placeholder,
  emptyHint,
  onChange,
}: EditableListSectionProps) {
  const [newItem, setNewItem] = useState("");

  const handleAdd = () => {
    const trimmed = newItem.trim();
    if (!trimmed) return;
    onChange([...items, trimmed]);
    setNewItem("");
  };

  const handleUpdate = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  const handleRemove = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
        {label}
      </label>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-500">
          {emptyHint}
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={item}
                onChange={(e) => handleUpdate(idx, e.target.value)}
                aria-label={`${label} item ${idx + 1}`}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-200"
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                aria-label={`Remove ${label} item ${idx + 1}`}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          aria-label={`Add item to ${label}`}
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!newItem.trim()}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add
        </button>
      </div>
    </div>
  );
}

export function EditableBrief({
  brief,
  isEdited,
  onChange,
  onResetEdits,
  onCopyBrief,
  copied,
}: EditableBriefProps) {
  const updateField = <K extends keyof DraftBrief>(
    field: K,
    value: DraftBrief[K],
  ) => {
    onChange({ ...brief, [field]: value });
  };

  const toBeConfirmedClass = (value: string) =>
    value.trim() === "To Be Confirmed"
      ? "border-amber-200 bg-amber-50/60 font-medium text-amber-900"
      : "border-slate-200 bg-slate-50/50 text-slate-900";

  return (
    <section
      aria-labelledby="editable-brief-heading"
      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-2.5">
          <FileCheck2
            className="mt-0.5 h-5 w-5 shrink-0 text-violet-600"
            aria-hidden="true"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="editable-brief-heading"
                className="tk-title"
              >
                Editable Project Brief
              </h2>
              {isEdited && (
                <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-800">
                  Edited
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500">
              Confirmed requirements only. Fields marked &ldquo;To Be Confirmed&rdquo; need client input.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isEdited && (
            <button
              type="button"
              onClick={onResetEdits}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Reset Draft
            </button>
          )}

          <button
            type="button"
            onClick={onCopyBrief}
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-200" aria-hidden="true" />
                Copied Brief
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Brief
              </>
            )}
          </button>
        </div>
      </div>

      <div className="space-y-8 px-5 py-6 sm:px-8 sm:py-8">
        <div>
          <label
            htmlFor="brief-project-title"
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
          >
            Project Title
          </label>
          <input
            id="brief-project-title"
            type="text"
            value={brief.projectTitle}
            onChange={(e) => updateField("projectTitle", e.target.value)}
            className="mt-1 w-full border-0 border-b border-slate-200 bg-transparent px-0 py-1.5 text-xl font-semibold tracking-tight text-slate-900 transition focus:border-violet-500 focus:outline-none focus:ring-0"
          />
        </div>

        <div className="space-y-3">
          <h3 className="border-b border-slate-100 pb-2 text-sm font-semibold text-slate-900">
            Overview
          </h3>
          <label
            htmlFor="brief-overview"
            className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
          >
            Project Overview
          </label>
          <textarea
            id="brief-overview"
            rows={3}
            value={brief.overview}
            onChange={(e) => updateField("overview", e.target.value)}
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 transition focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-100"
          />
        </div>

        <div className="space-y-5">
          <h3 className="border-b border-slate-100 pb-2 text-sm font-semibold text-slate-900">
            Scope and Features
          </h3>

          <EditableListSection
            label="Confirmed Scope"
            items={brief.scope}
            placeholder="Add confirmed scope item..."
            emptyHint="No confirmed scope items yet. Add one below or confirm with the client."
            onChange={(items) => updateField("scope", items)}
          />

          <EditableListSection
            label="Functional Requirements"
            items={brief.features}
            placeholder="Add confirmed feature..."
            emptyHint="No confirmed features yet."
            onChange={(items) => updateField("features", items)}
          />

          <EditableListSection
            label="Deliverables"
            items={brief.deliverables}
            placeholder="Add deliverable..."
            emptyHint="To Be Confirmed — no specific deliverables stated yet."
            onChange={(items) => updateField("deliverables", items)}
          />
        </div>

        <div className="space-y-4">
          <h3 className="border-b border-slate-100 pb-2 text-sm font-semibold text-slate-900">
            Timeline, Budget and Content
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="brief-deadline"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Deadline
              </label>
              <input
                id="brief-deadline"
                type="text"
                value={brief.deadline}
                onChange={(e) => updateField("deadline", e.target.value)}
                className={`mt-1.5 w-full rounded-xl border px-3 py-2 text-sm transition focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-100 ${toBeConfirmedClass(brief.deadline)}`}
              />
            </div>

            <div>
              <label
                htmlFor="brief-budget"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Budget
              </label>
              <input
                id="brief-budget"
                type="text"
                value={brief.budget}
                onChange={(e) => updateField("budget", e.target.value)}
                className={`mt-1.5 w-full rounded-xl border px-3 py-2 text-sm transition focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-100 ${toBeConfirmedClass(brief.budget)}`}
              />
            </div>

            <div>
              <label
                htmlFor="brief-content-owner"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Content Ownership
              </label>
              <input
                id="brief-content-owner"
                type="text"
                value={brief.contentOwner}
                onChange={(e) => updateField("contentOwner", e.target.value)}
                className={`mt-1.5 w-full rounded-xl border px-3 py-2 text-sm transition focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-100 ${toBeConfirmedClass(brief.contentOwner)}`}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {(brief.additionalSections ?? []).map((section, index) => (
            <div key={index} className="space-y-2 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2">
                <input aria-label={`Section ${index + 1} title`} value={section.title} onChange={(event) => updateField("additionalSections", (brief.additionalSections ?? []).map((item, i) => i === index ? { ...item, title: event.target.value } : item))} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900" />
                <button type="button" aria-label={`Remove section ${section.title}`} onClick={() => updateField("additionalSections", (brief.additionalSections ?? []).filter((_, i) => i !== index))} className="rounded-lg border border-slate-200 p-2 text-slate-600"><Trash2 className="h-4 w-4" /></button>
              </div>
              <textarea aria-label={`${section.title || "Untitled section"} content`} rows={3} value={section.content} onChange={(event) => updateField("additionalSections", (brief.additionalSections ?? []).map((item, i) => i === index ? { ...item, content: event.target.value } : item))} className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900" />
            </div>
          ))}
          <button type="button" onClick={() => updateField("additionalSections", [...(brief.additionalSections ?? []), { title: "New section", content: "To Be Confirmed" }])} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700"><Plus className="h-4 w-4" /> Add section</button>
        </div>

        <div className="space-y-4">
          <h3 className="border-b border-slate-100 pb-2 text-sm font-semibold text-slate-900">
            Open Items
          </h3>
          <EditableListSection
            label="Unresolved Decisions"
            items={brief.unresolvedDecisions}
            placeholder="Add unresolved decision..."
            emptyHint="No unresolved decisions recorded."
            onChange={(items) => updateField("unresolvedDecisions", items)}
          />
        </div>
      </div>
    </section>
  );
}
