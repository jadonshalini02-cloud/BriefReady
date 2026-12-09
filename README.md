# BriefReady — AI-Powered Project Brief Generator

**Paste a request → Review requirements → Create a clear brief.**

BriefReady converts vague, unstructured client project requests into structured, editable project briefs by separating **Confirmed** requirements, **Unclear** wording, and **Missing** project decisions—without inventing assumptions.

---

## Features

- **Request Input & Validation**: Paste any client message with live character count, empty-input validation, one-click sample request loader, and reset controls.
- **Interactive Original Request View**: Highlights **Confirmed** phrases (green) and **Unclear** phrases (amber) directly in the client's original text. Clicking any highlight reveals its classification, explanation, and supporting source wording.
- **3-Column Review Panel**:
  - **Confirmed**: Explicitly stated requirements backed by verbatim source quotes.
  - **Unclear**: Subjective or ambiguous wording (e.g., *"modern"*, *"quickly"*) with explanations of why clarification is needed.
  - **Missing**: Absent or undecided project essentials (budget, deadline, content ownership, etc.) with priority tags.
- **Prioritized Client Questions**: Automatically generated follow-up questions grouped into **High**, **Medium**, and **Low** priority, with one-click **Copy Questions**.
- **Editable Project Brief**: Structured brief populated strictly from confirmed facts (`"To Be Confirmed"` for unconfirmed logistics). Every field and list item can be edited live and copied via **Copy Brief**.
- **Secure Backend AI Processing**: Uses Google's official `@google/genai` SDK inside Next.js API routes (`POST /api/analyze`) with strict Zod schema validation and zero frontend key exposure.

---

## Tech Stack

- **Framework**: Next.js (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **AI SDK**: `@google/genai` (Google Gemini API)
- **Validation**: Zod
- **Icons**: `lucide-react`

---

## Project Structure

```text
src/
├── app/
│   ├── api/analyze/route.ts   # Server-side Gemini API route + Zod validation
│   ├── globals.css            # Tailwind CSS entry
│   ├── layout.tsx             # Root layout and metadata
│   └── page.tsx               # Main BriefReady interactive dashboard
├── components/
│   ├── AnalysisSkeleton.tsx   # Loading state skeleton
│   ├── ClientQuestions.tsx    # Prioritized questions & Copy Questions
│   ├── EditableBrief.tsx      # Editable project brief & Copy Brief
│   ├── ErrorBanner.tsx        # Error state with Retry button
│   ├── Header.tsx             # Application header & category legend
│   ├── OriginalRequestView.tsx# Clickable highlighted original request
│   ├── RequestInput.tsx       # Request textarea, sample loader, actions
│   └── ReviewPanel.tsx        # Confirmed / Unclear / Missing panels
└── lib/
    ├── format-export.ts       # Clipboard formatters for brief & questions
    ├── gemini.ts              # Gemini client, structured schema & prompt rules
    ├── highlight.ts           # Non-overlapping phrase highlighting engine
    ├── sample-request.ts      # One-click sample client request
    └── schemas.ts             # Zod schemas and TypeScript types
```

---

## Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the Google Gemini API Key

1. Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Set your environment variables in `.env.local`:

   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   ```

   - `GEMINI_API_KEY` is read **only on the server** inside `src/lib/gemini.ts` and is never exposed to browser code.
   - `GEMINI_MODEL` is configurable (defaults to `gemini-2.5-flash`).

### 3. Run the development server

```bash
npm run dev
```

Open [https://brief-ready-dusky.vercel.app?utm_source=chatgpt.com] in your browser.

### 4. Run checks and tests

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in the [Vercel Dashboard](https://vercel.com/new).
3. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google Gemini API key
   - `GEMINI_MODEL` = `gemini-2.5-flash` (or your preferred Gemini model)
4. Click **Deploy**. Vercel automatically detects Next.js and builds the application.

Alternatively, deploy from the CLI:

```bash
npx vercel
```
