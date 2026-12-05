# BriefReady SaaS UI redesign: changed files

Visual and label changes only. No changes to the Gemini client
(src/lib/gemini.ts), the API route (src/app/api/analyze/route.ts), Zod
schemas, highlighting logic, export formatting, or sample request.

Changed files:
- src/app/globals.css: warm neutral palette and navy text via theme tokens, Inter font, focus styles
- src/app/layout.tsx: unchanged in final output (font import moved into globals.css)
- src/app/page.tsx: hero section ("Turn unclear requests..."), "How it works" section, anchors
- src/components/Header.tsx: tagline, Dashboard and How it works navigation, sticky header
- src/components/RequestInput.tsx: microcopy tip, violet Generate Brief button
- src/components/ClientQuestions.tsx: heading renamed to "Questions to clarify", card shadow
- src/components/EditableBrief.tsx: document-style layout; same fields, handlers and ids

Not changed: ReviewPanel.tsx, OriginalRequestView.tsx, ErrorBanner.tsx,
AnalysisSkeleton.tsx, RequestInput logic, all lib/ files, package.json.

Not added (no matching data in the AI output or schema):
- "Objectives" and "Next Steps" brief sections. The schema has no such fields.

Known pre-existing issue (not changed):
- npm test fails: tests expect default model "gemini-2.5-flash", code uses "gemini-3.5-flash-lite".
- Copied questions still begin with "CLIENT CLARIFICATION QUESTIONS" (export text in format-export.ts).
