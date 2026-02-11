"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { JobDescriptionInput } from "@/components/job-description-input";
import { GenerationSettings } from "@/components/generation-settings";
import { CoverLetterOutput } from "@/components/cover-letter-output";
import { buildCoverLetterData } from "@/lib/cover-letter";
import profileJson from "@/data/profile.json";
import type {
  GenerationSettings as Settings,
  JDAnalysis,
  Profile,
} from "@/types";

const profile = profileJson as Profile;

interface UploadedFile {
  name: string;
  pageCount: number;
}

export default function Home() {
  const [jobDescription, setJobDescription] = useState("");
  const [settings, setSettings] = useState<Settings>({
    tone: "confident",
    length: "standard",
    emphasis: "balanced",
  });
  const [coverLetter, setCoverLetter] = useState("");
  const [analysis, setAnalysis] = useState<JDAnalysis | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);

  const isLoading = isExtracting || isAnalyzing || isGenerating;

  const letterData = useMemo(() => {
    if (!analysis || !coverLetter) return null;
    return buildCoverLetterData(profile, analysis, coverLetter);
  }, [analysis, coverLetter]);

  async function handleFileUpload(file: File) {
    setError("");
    setIsExtracting(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/extract", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to extract text from PDF");
      }

      const extractedText = Array.isArray(data.text)
        ? data.text.join("\n")
        : String(data.text ?? "");
      setJobDescription(extractedText);
      setUploadedFile({ name: data.filename, pageCount: data.pageCount });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to extract text from PDF"
      );
    } finally {
      setIsExtracting(false);
    }
  }

  function handleRemoveFile() {
    setUploadedFile(null);
    setJobDescription("");
  }

  async function handleGenerate() {
    if (!jobDescription.trim()) return;

    setError("");
    setCoverLetter("");
    setAnalysis(null);
    setIsAnalyzing(true);

    try {
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription }),
      });

      if (!analyzeRes.ok) {
        throw new Error(`Analysis failed: ${analyzeRes.statusText}`);
      }

      const jdAnalysis: JDAnalysis = await analyzeRes.json();
      setAnalysis(jdAnalysis);
      setIsAnalyzing(false);
      setIsGenerating(true);

      const generateRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis: jdAnalysis, settings }),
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
    setUploadedFile(null);
    setAnalysis(null);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <header className="mb-10">
        <h1 className="text-2xl font-bold tracking-tight">CoverForge</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload a job posting or paste a description. Get a tailored cover
          letter.
        </p>
      </header>

      <div className="space-y-6">
        <JobDescriptionInput
          value={jobDescription}
          onChange={setJobDescription}
          onFileUpload={handleFileUpload}
          onRemoveFile={handleRemoveFile}
          disabled={isLoading}
          isExtracting={isExtracting}
          uploadedFile={uploadedFile}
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
            {isExtracting
              ? "Extracting..."
              : isAnalyzing
                ? "Analyzing..."
                : isGenerating
                  ? "Generating..."
                  : "Generate Cover Letter"}
          </Button>
          {(coverLetter || jobDescription) && (
            <Button
              variant="outline"
              onClick={handleClear}
              disabled={isLoading}
            >
              Clear
            </Button>
          )}
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <CoverLetterOutput
          content={coverLetter}
          isGenerating={isGenerating}
          letterData={letterData}
        />
      </div>
    </div>
  );
}
