"use client";

interface StatsRowProps {
  confirmed: number | null;
  unclear: number | null;
  missing: number | null;
  questions: number | null;
}

function display(value: number | null): string {
  return value === null ? "—" : String(value);
}

export function StatsRow({ confirmed, unclear, missing, questions }: StatsRowProps) {
  const cards = [
    { label: "Confirmed requirements", value: confirmed, note: "Explicitly stated", featured: true },
    { label: "Unclear wording", value: unclear, note: "Needs a definition", featured: false },
    { label: "Missing decisions", value: missing, note: "Not in the request", featured: false },
    { label: "Questions to ask", value: questions, note: "Ready to send", featured: false },
  ];

  return (
    <section aria-label="Analysis summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${
            card.featured
              ? "border-violet-700 bg-gradient-to-br from-violet-700 to-violet-900 text-white"
              : "border-slate-200 bg-white text-slate-900"
          }`}
        >
          <p className={`text-sm font-medium ${card.featured ? "text-violet-100" : "text-slate-600"}`}>
            {card.label}
          </p>
          <p className={`tk-display mt-4 text-5xl ${card.featured ? "text-white" : "text-slate-900"}`}>
            {display(card.value)}
          </p>
          <p className={`mt-3 text-xs ${card.featured ? "text-violet-200" : "text-slate-500"}`}>
            {card.value === null ? "Generate a brief to see this count" : card.note}
          </p>
        </div>
      ))}
    </section>
  );
}
