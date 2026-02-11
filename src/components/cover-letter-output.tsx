"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CoverLetterData } from "@/types";

interface CoverLetterOutputProps {
  content: string;
  isGenerating: boolean;
  letterData: CoverLetterData | null;
}

export function CoverLetterOutput({
  content,
  isGenerating,
  letterData,
}: CoverLetterOutputProps) {
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  async function handleCopy() {
    if (!letterData) return;
    const fullText = buildPlainText(letterData);
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDownloadPDF() {
    if (!letterData) return;
    setIsDownloading(true);
    try {
      const { generatePDF } = await import("@/lib/pdf");
      const blob = await generatePDF(letterData);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const companySlug = letterData.companyName
        .replace(/[^a-zA-Z0-9]/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_|_$/g, "");
      a.download = `Cover_Letter_${companySlug}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setIsDownloading(false);
    }
  }

  if (!content && !isGenerating) return null;

  const paragraphs = content
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const showFormattedPreview = letterData && !isGenerating;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">
          {isGenerating ? "Generating..." : "Cover Letter"}
        </h2>
        {content && !isGenerating && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? "Copied!" : "Copy"}
            </Button>
            {letterData && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPDF}
                disabled={isDownloading}
              >
                {isDownloading ? "Generating PDF..." : "Download PDF"}
              </Button>
            )}
          </div>
        )}
      </div>

      <Card>
        <CardContent className="pt-6">
          {showFormattedPreview ? (
            <div className="space-y-4 text-sm leading-relaxed">
              {/* Header */}
              <div className="text-center space-y-1">
                <p className="text-xl font-bold">{letterData.name}</p>
                <p className="text-xs text-muted-foreground">
                  {[
                    letterData.phone,
                    letterData.email,
                    letterData.linkedin ? (
                      <a
                        key="li"
                        href={`https://${letterData.linkedin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        LinkedIn
                      </a>
                    ) : null,
                    letterData.github ? (
                      <a
                        key="gh"
                        href={`https://${letterData.github}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        GitHub
                      </a>
                    ) : null,
                    letterData.website ? (
                      <a
                        key="web"
                        href={`https://${letterData.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Website
                      </a>
                    ) : null,
                  ]
                    .filter(Boolean)
                    .map((item, i, arr) => (
                      <span key={i}>
                        {item}
                        {i < arr.length - 1 ? " | " : ""}
                      </span>
                    ))}
                </p>
              </div>

              {/* Date */}
              <p>{letterData.date}</p>

              {/* Recipient */}
              <div>
                <p>Hiring Manager</p>
                {letterData.companyName && letterData.companyName !== "Unknown" && (
                  <p>{letterData.companyName}</p>
                )}
              </div>

              {/* Subject */}
              <p className="font-bold">Re: {letterData.roleTitle}</p>

              {/* Salutation */}
              <p>Dear Hiring Manager,</p>

              {/* Body */}
              {paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}

              {/* Closing */}
              <p>Thank you for considering my application.</p>
              <p>Sincerely,</p>
              <p className="font-bold">{letterData.name}</p>
            </div>
          ) : (
            <div className="whitespace-pre-wrap text-sm leading-relaxed">
              {content}
              {isGenerating && (
                <span className="inline-block w-1.5 h-4 bg-foreground animate-pulse ml-0.5 align-text-bottom" />
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function buildPlainText(data: CoverLetterData): string {
  const lines = [
    data.name,
    [data.phone, data.email, data.linkedin, data.github, data.website]
      .filter(Boolean)
      .join(" | "),
    "",
    data.date,
    "",
    "Hiring Manager",
    ...(data.companyName && data.companyName !== "Unknown"
      ? [data.companyName]
      : []),
    "",
    `Re: ${data.roleTitle}`,
    "",
    "Dear Hiring Manager,",
    "",
    data.body,
    "",
    "Thank you for considering my application.",
    "",
    "Sincerely,",
    "",
    data.name,
  ];
  return lines.join("\n");
}
