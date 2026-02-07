"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface CoverLetterOutputProps {
  content: string;
  isGenerating: boolean;
}

export function CoverLetterOutput({
  content,
  isGenerating,
}: CoverLetterOutputProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!content && !isGenerating) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">
          {isGenerating ? "Generating..." : "Cover Letter"}
        </h2>
        {content && !isGenerating && (
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? "Copied!" : "Copy"}
          </Button>
        )}
      </div>
      <Card>
        <CardContent className="pt-6">
          <div className="whitespace-pre-wrap text-sm leading-relaxed">
            {content}
            {isGenerating && (
              <span className="inline-block w-1.5 h-4 bg-foreground animate-pulse ml-0.5 align-text-bottom" />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
