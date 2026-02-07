import fs from "fs";
import path from "path";
import { nebius, MODEL } from "@/lib/nebius";
import { buildGeneratePrompt } from "@/lib/prompts";
import type { Profile, JDAnalysis, GenerationSettings } from "@/types";

export async function POST(request: Request) {
  const { analysis, settings } = (await request.json()) as {
    analysis: JDAnalysis;
    settings: GenerationSettings;
  };

  const profilePath = path.join(process.cwd(), "src/data/profile.json");
  const profile: Profile = JSON.parse(fs.readFileSync(profilePath, "utf-8"));

  const stream = await nebius.chat.completions.create({
    model: MODEL,
    messages: buildGeneratePrompt(analysis, profile, settings),
    stream: true,
    temperature: 0.7,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || "";
        if (text) {
          controller.enqueue(encoder.encode(text));
        }
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
