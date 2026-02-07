import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import type { Profile, JDAnalysis, GenerationSettings } from "@/types";

export function buildAnalyzePrompt(
  jobDescription: string
): ChatCompletionMessageParam[] {
  return [
    {
      role: "system",
      content: `You are a job description analyzer. Parse the following job description and extract structured information. Return ONLY valid JSON, no markdown code fences.

Extract these fields:
- role_title (string): the job title
- company_name (string): the company name, or "Unknown" if not found
- key_requirements (string[]): must-have qualifications
- preferred_qualifications (string[]): nice-to-have qualifications
- technical_skills (string[]): specific technologies and tools mentioned
- soft_skills (string[]): interpersonal, leadership, and communication qualities
- experience_level (string): "entry", "mid", "senior", or "lead"
- industry (string): the industry or domain`,
    },
    {
      role: "user",
      content: jobDescription,
    },
  ];
}

const LENGTH_MAP: Record<GenerationSettings["length"], { label: string; words: string }> = {
  concise: { label: "Concise", words: "250-300" },
  standard: { label: "Standard", words: "350-450" },
  detailed: { label: "Detailed", words: "500-600" },
};

export function buildGeneratePrompt(
  analysis: JDAnalysis,
  profile: Profile,
  settings: GenerationSettings
): ChatCompletionMessageParam[] {
  const { words } = LENGTH_MAP[settings.length];

  return [
    {
      role: "system",
      content: `You are a cover letter writer for ${profile.personal.name}, a ${profile.personal.title} based in ${profile.personal.location}.

PROFILE CONTEXT:
${JSON.stringify(profile, null, 2)}

INSTRUCTIONS:
- Write a cover letter that maps ${profile.personal.name}'s specific experiences to this role's requirements.
- Lead with the most compelling match between their background and the role.
- Include 2-3 specific, quantified achievements that directly relate to the job requirements.
- Tone: ${settings.tone}
- Length: ~${words} words
- Emphasis: ${settings.emphasis}
- Do NOT use generic phrases like: ${profile.writing_preferences.avoid_phrases.map((p) => `"${p}"`).join(", ")}
- Do NOT repeat the job description back. Show understanding through relevance, not parroting.
- Sound like a real person, not a template.
- Opening style: ${profile.writing_preferences.preferred_opening_style}
- Closing style: ${profile.writing_preferences.preferred_closing_style}
- Output ONLY the cover letter text. No headers, labels, or metadata.`,
    },
    {
      role: "user",
      content: `JD ANALYSIS:
Role: ${analysis.role_title} at ${analysis.company_name}
Level: ${analysis.experience_level}
Industry: ${analysis.industry}

Key Requirements:
${analysis.key_requirements.map((r) => `- ${r}`).join("\n")}

Preferred Qualifications:
${analysis.preferred_qualifications.map((q) => `- ${q}`).join("\n")}

Technical Skills Needed:
${analysis.technical_skills.map((s) => `- ${s}`).join("\n")}

Soft Skills Needed:
${analysis.soft_skills.map((s) => `- ${s}`).join("\n")}

Generate the cover letter now.`,
    },
  ];
}
