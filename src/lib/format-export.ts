import type { DraftBrief, Priority, QuestionItem } from "./schemas";

const PRIORITY_ORDER: Priority[] = ["High", "Medium", "Low"];

function formatList(items: string[], fallback = "To Be Confirmed"): string {
  const cleaned = items.map((item) => item.trim()).filter(Boolean);
  if (cleaned.length === 0) {
    return `- ${fallback}`;
  }
  return cleaned.map((item) => `- ${item}`).join("\n");
}

export function formatBriefForCopy(brief: DraftBrief): string {
  const title = brief.projectTitle.trim() || "Untitled Project";
  const overview = brief.overview.trim() || "To Be Confirmed";
  const deadline = brief.deadline.trim() || "To Be Confirmed";
  const budget = brief.budget.trim() || "To Be Confirmed";
  const contentOwner = brief.contentOwner.trim() || "To Be Confirmed";

  return [
    `PROJECT BRIEF: ${title}`,
    `=${"=".repeat(Math.min(50, title.length + 15))}`,
    "",
    "PROJECT OVERVIEW",
    overview,
    "",
    "CONFIRMED SCOPE",
    formatList(brief.scope),
    "",
    "FUNCTIONAL REQUIREMENTS", 
    formatList(brief.features),
    "",
    "DELIVERABLES",
    formatList(brief.deliverables),
    "",
    "PROJECT LOGISTICS",
    `- Deadline: ${deadline}`,
    `- Budget: ${budget}`,
    `- Content Ownership: ${contentOwner}`,
    "",
    "UNRESOLVED DECISIONS",
    formatList(brief.unresolvedDecisions, "None"),
    ...(brief.additionalSections ?? []).flatMap((section) => ["", section.title.trim() || "UNTITLED SECTION", section.content.trim() || "To Be Confirmed"]),
  ].join("\n");
}

export function groupQuestionsByPriority(
  questions: QuestionItem[],
): Record<Priority, QuestionItem[]> {
  const grouped: Record<Priority, QuestionItem[]> = {
    High: [],
    Medium: [],
    Low: [],
  };

  for (const q of questions) {
    grouped[q.priority].push(q);
  }

  return grouped;
}

export function formatQuestionsForCopy(questions: QuestionItem[]): string {
  if (questions.length === 0) {
    return "No clarification questions generated.";
  }

  const grouped = groupQuestionsByPriority(questions);
  const sections: string[] = ["CLIENT CLARIFICATION QUESTIONS", "============================"];

  for (const priority of PRIORITY_ORDER) {
    const items = grouped[priority];
    if (items.length === 0) continue;
    sections.push("", `${priority.toUpperCase()} PRIORITY`);
    items.forEach((item, index) => {
      sections.push(`${index + 1}. ${item.question} (Related to: ${item.relatedTo})`);
    });
  }

  return sections.join("\n");
}
