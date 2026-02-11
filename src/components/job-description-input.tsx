"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, FileText, X, ChevronDown, ChevronUp } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface UploadedFile {
  name: string;
  pageCount: number;
}

interface JobDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
  onFileUpload: (file: File) => void;
  disabled?: boolean;
  isExtracting?: boolean;
  uploadedFile?: UploadedFile | null;
  onRemoveFile: () => void;
}

export function JobDescriptionInput({
  value,
  onChange,
  onFileUpload,
  disabled,
  isExtracting,
  uploadedFile,
  onRemoveFile,
}: JobDescriptionInputProps) {
  const [mode, setMode] = useState<"upload" | "text">("upload");
  const [isDragOver, setIsDragOver] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) onFileUpload(file);
    },
    [onFileUpload]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFileUpload(file);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [onFileUpload]
  );

  function switchToText() {
    setMode("text");
    if (uploadedFile) onRemoveFile();
  }

  function switchToUpload() {
    setMode("upload");
    onChange("");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>Job Description</Label>
        {value && (
          <span className="text-xs text-muted-foreground">
            {value.length.toLocaleString()} chars
          </span>
        )}
      </div>

      {mode === "upload" ? (
        <>
          {uploadedFile ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{uploadedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {uploadedFile.pageCount} page{uploadedFile.pageCount !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRemoveFile}
                  disabled={disabled}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {value && (
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPreview ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                  {showPreview ? "Hide" : "Show"} extracted text
                </button>
              )}

              {showPreview && value && (
                <div className="max-h-48 overflow-y-auto rounded-md border border-border bg-muted/50 p-3 text-xs font-mono whitespace-pre-wrap text-muted-foreground">
                  {value}
                </div>
              )}
            </div>
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !disabled && !isExtracting && fileInputRef.current?.click()}
              className={`flex min-h-[200px] cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed transition-colors ${
                isDragOver
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-muted-foreground"
              } ${disabled || isExtracting ? "pointer-events-none opacity-50" : ""}`}
            >
              {isExtracting ? (
                <>
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted-foreground border-t-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Extracting text...
                  </p>
                </>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <div className="text-center">
                    <p className="text-sm font-medium">
                      Drop a PDF here or click to browse
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      PDF files up to 10MB
                    </p>
                  </div>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          )}

          <button
            type="button"
            onClick={switchToText}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Or paste text manually
          </button>
        </>
      ) : (
        <>
          <Textarea
            placeholder="Paste the full job description here..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className="min-h-[240px] resize-y font-mono text-sm"
          />
          <button
            type="button"
            onClick={switchToUpload}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Or upload a PDF instead
          </button>
        </>
      )}
    </div>
  );
}
