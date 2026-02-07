"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { JobDescriptionInput } from "@/components/job-description-input";
import { GenerationSettings } from "@/components/generation-settings";
import { CoverLetterOutput } from "@/components/cover-letter-output";
import type { GenerationSettings as Settings, JDAnalysis } from "@/types";

export default function Home() {
  const [jobDescription, setJobDescription] = useState("");
  const [settings, setSettings] = useState<Settings>({
    tone: "confident",
    length: "standard",
    emphasis: "balanced",
  });
  const [coverLetter, setCoverLetter] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  const isLoading = isAnalyzing || isGenerating;

  async function handleGenerate() {
    if (!jobDescription.trim()) return;

    setError("");
    setCoverLetter("");
    setIsAnalyzing(true);

    try {
      // Phase 1: Analyze JD
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription }),
      });

      if (!analyzeRes.ok) {
        throw new Error(`Analysis failed: ${analyzeRes.statusText}`);
      }

      const analysis: JDAnalysis = await analyzeRes.json();
      setIsAnalyzing(false);
      setIsGenerating(true);

      // Phase 2: Generate cover letter (streaming)
      const generateRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis, settings }),
      });

      if (!generateRes.ok) {
        throw new Error(`Generation failed: ${generateRes.statusText}`);
      }

      const reader = generateRes.body?.getReader();
      if (!reader) throw new Error("No response stream");

      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value);
        setCoverLetter((prev) => prev + text);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsAnalyzing(false);
      setIsGenerating(false);
    }
  }

  function handleClear() {
    setJobDescription("");
    setCoverLetter("");
    setError("");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <header className="mb-10">
        <h1 className="text-2xl font-bold tracking-tight">CoverForge</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Paste a job description. Get a tailored cover letter.
        </p>
      </header>

      <div className="space-y-6">
        <JobDescriptionInput
          value={jobDescription}
          onChange={setJobDescription}
          disabled={isLoading}
        />

        <GenerationSettings
          settings={settings}
          onChange={setSettings}
          disabled={isLoading}
        />

        <div className="flex gap-3">
          <Button
            onClick={handleGenerate}
            disabled={isLoading || !jobDescription.trim()}
            className="flex-1"
          >
            {isAnalyzing
              ? "Analyzing..."
              : isGenerating
                ? "Generating..."
                : "Generate Cover Letter"}
          </Button>
          {(coverLetter || jobDescription) && (
            <Button variant="outline" onClick={handleClear} disabled={isLoading}>
              Clear
            </Button>
          )}
        </div>

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        <CoverLetterOutput
          content={coverLetter}
          isGenerating={isGenerating}
        />
      </div>
    </div>
  );
}
