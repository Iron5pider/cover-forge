import { NextResponse } from "next/server";
import { nebius, MODEL } from "@/lib/nebius";
import { buildAnalyzePrompt } from "@/lib/prompts";
import type { JDAnalysis } from "@/types";

export async function POST(request: Request) {
  const { jobDescription } = (await request.json()) as {
    jobDescription: string;
  };

  if (!jobDescription?.trim()) {
    return NextResponse.json(
      { error: "Job description is required" },
      { status: 400 }
    );
  }

  const completion = await nebius.chat.completions.create({
    model: MODEL,
    messages: buildAnalyzePrompt(jobDescription),
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    return NextResponse.json(
      { error: "No response from model" },
      { status: 502 }
    );
  }

  const analysis: JDAnalysis = JSON.parse(content);
  return NextResponse.json(analysis);
}
