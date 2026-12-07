import { z } from "zod";

export const PrioritySchema = z.enum(["High", "Medium", "Low"]);
export type Priority = z.infer<typeof PrioritySchema>;

export const ConfirmedItemSchema = z.object({
  text: z.string().min(1, "Confirmed item text is required"),
  source: z.string().min(1, "Supporting source text is required"),
  explanation: z.string().min(1, "Explanation is required"),
});
export type ConfirmedItem = z.infer<typeof ConfirmedItemSchema>;

export const UnclearItemSchema = z.object({
  text: z.string().min(1, "Unclear item text is required"),
  source: z.string().min(1, "Source wording is required"),
  reason: z.string().min(1, "Ambiguity reason is required"),
});
export type UnclearItem = z.infer<typeof UnclearItemSchema>;

export const MissingItemSchema = z.object({
  field: z.string().min(1, "Missing field name is required"),
  reason: z.string().min(1, "Reason is required"),
  priority: PrioritySchema,
});
export type MissingItem = z.infer<typeof MissingItemSchema>;

export const QuestionItemSchema = z.object({
  question: z.string().min(1, "Question text is required"),
  priority: PrioritySchema,
  relatedTo: z.string().min(1, "Related topic is required"),
});
export type QuestionItem = z.infer<typeof QuestionItemSchema>;

export const DraftBriefSchema = z.object({
  projectTitle: z.string().min(1).default("Untitled Project"),
  overview: z.string().min(1),
  scope: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  deliverables: z.array(z.string()).default([]),
  deadline: z.string().min(1).default("To Be Confirmed"),
  budget: z.string().min(1).default("To Be Confirmed"),
  contentOwner: z.string().min(1).default("To Be Confirmed"),
  unresolvedDecisions: z.array(z.string()).default([]),
  additionalSections: z.array(z.object({ title: z.string().max(150), content: z.string().max(10000) })).max(50).optional(),
});
export type DraftBrief = z.infer<typeof DraftBriefSchema>;

export const BriefAnalysisSchema = z.object({
  summary: z.string().min(1, "Summary is required"),
  confirmed: z.array(ConfirmedItemSchema).default([]),
  unclear: z.array(UnclearItemSchema).default([]),
  missing: z.array(MissingItemSchema).default([]),
  questions: z.array(QuestionItemSchema).default([]),
  draftBrief: DraftBriefSchema,
});
export type BriefAnalysis = z.infer<typeof BriefAnalysisSchema>;

export const AnalyzeRequestSchema = z.object({
  requestText: z
    .string()
    .trim()
    .min(1, "Please paste a client project request before generating a brief.")
    .max(15000, "Project request is too long (maximum 15,000 characters)."),
});
export type AnalyzeRequestInput = z.infer<typeof AnalyzeRequestSchema>;
