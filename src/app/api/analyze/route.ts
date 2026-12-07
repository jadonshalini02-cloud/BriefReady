import { NextResponse } from "next/server";
import {
  AnalysisServiceError,
  analyzeProjectRequest,
} from "@/lib/gemini";
import { AnalyzeRequestSchema } from "@/lib/schemas";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsedInput = AnalyzeRequestSchema.safeParse(body);
  if (!parsedInput.success) {
    return NextResponse.json(
      {
        error:
          parsedInput.error.issues[0]?.message ||
          "Please provide a valid client project request.",
        details: parsedInput.error.issues.map((issue) => issue.message),
      },
      { status: 400 },
    );
  }

  try {
    const analysis = await analyzeProjectRequest(parsedInput.data.requestText);
    return NextResponse.json(analysis, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[analysis] Request failed", {
      type: error instanceof Error ? error.name : "UnknownError",
      status: error instanceof AnalysisServiceError ? error.statusCode : 500,
      details: error instanceof AnalysisServiceError ? error.details : undefined,
    });
    if (error instanceof AnalysisServiceError) {
      return NextResponse.json(
        {
          error: error.message,
          details: error.details,
        },
        { status: error.statusCode },
      );
    }

    return NextResponse.json(
      { error: "An unexpected server error occurred during analysis." },
      { status: 500 },
    );
  }
}
