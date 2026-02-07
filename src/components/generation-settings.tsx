"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { GenerationSettings as Settings } from "@/types";

interface GenerationSettingsProps {
  settings: Settings;
  onChange: (settings: Settings) => void;
  disabled?: boolean;
}

export function GenerationSettings({
  settings,
  onChange,
  disabled,
}: GenerationSettingsProps) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="space-y-2">
        <Label>Tone</Label>
        <Select
          value={settings.tone}
          onValueChange={(v) =>
            onChange({ ...settings, tone: v as Settings["tone"] })
          }
          disabled={disabled}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="professional">Professional</SelectItem>
            <SelectItem value="conversational">Conversational</SelectItem>
            <SelectItem value="confident">Confident</SelectItem>
            <SelectItem value="enthusiastic">Enthusiastic</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Length</Label>
        <Select
          value={settings.length}
          onValueChange={(v) =>
            onChange({ ...settings, length: v as Settings["length"] })
          }
          disabled={disabled}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="concise">Concise</SelectItem>
            <SelectItem value="standard">Standard</SelectItem>
            <SelectItem value="detailed">Detailed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Emphasis</Label>
        <Select
          value={settings.emphasis}
          onValueChange={(v) =>
            onChange({ ...settings, emphasis: v as Settings["emphasis"] })
          }
          disabled={disabled}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="balanced">Balanced</SelectItem>
            <SelectItem value="technical">Technical</SelectItem>
            <SelectItem value="leadership">Leadership</SelectItem>
            <SelectItem value="creative">Creative</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
