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

const LENGTH_MAP: Record<
  GenerationSettings["length"],
  { words: string; paragraphs: string }
> = {
  concise: { words: "250-300", paragraphs: "3-4" },
  standard: { words: "350-450", paragraphs: "4-5" },
  detailed: { words: "500-600", paragraphs: "5-6" },
};

const EMPHASIS_GUIDANCE: Record<GenerationSettings["emphasis"], string> = {
  technical:
    "Prioritize technical skills, tools, and engineering accomplishments. Lead with quantified technical impact.",
  leadership:
    "Prioritize leadership, team collaboration, and organizational impact. Highlight initiatives led and people influenced.",
  creative:
    "Prioritize creative problem-solving, innovation, and unique approaches. Highlight unconventional solutions.",
  balanced:
    "Balance technical skills with soft skills and cultural fit. Mix quantified achievements with interpersonal strengths.",
};

const TONE_GUIDANCE: Record<GenerationSettings["tone"], string> = {
  professional:
    "Formal and polished. Use precise language, measured claims, and structured argumentation.",
  conversational:
    "Warm and approachable while remaining professional. Use natural phrasing and occasional contractions.",
  confident:
    "Direct and assertive. Lead with accomplishments, use strong action verbs, and make clear capability claims.",
  enthusiastic:
    "Energetic and passionate. Show genuine excitement about the opportunity while backing it with substance.",
};

function buildCuratedProfile(
  profile: Profile,
  analysis: JDAnalysis
): string {
  const jdKeywords = [
    ...analysis.key_requirements,
    ...analysis.preferred_qualifications,
    ...analysis.technical_skills,
    ...analysis.soft_skills,
  ]
    .join(" ")
    .toLowerCase();

  // Score experiences by keyword overlap with JD
  const scoredExperiences = profile.experiences.map((exp) => {
    const expText = [
      exp.description,
      ...exp.highlights,
      ...exp.skills_used,
      ...exp.keywords,
    ]
      .join(" ")
      .toLowerCase();
    const score = analysis.technical_skills.reduce(
      (s, skill) => s + (expText.includes(skill.toLowerCase()) ? 2 : 0),
      0
    ) + analysis.key_requirements.reduce(
      (s, req) => {
        const words = req.toLowerCase().split(/\s+/);
        return s + words.filter((w) => expText.includes(w)).length;
      },
      0
    );
    return { exp, score };
  });
  scoredExperiences.sort((a, b) => b.score - a.score);
  const topExperiences = scoredExperiences.slice(0, 3).map((s) => s.exp);

  // Score projects similarly
  const scoredProjects = profile.projects.map((proj) => {
    const projText = [
      proj.description,
      ...proj.highlights,
      ...proj.tech_stack,
      ...proj.keywords,
    ]
      .join(" ")
      .toLowerCase();
    const score = analysis.technical_skills.reduce(
      (s, skill) => s + (projText.includes(skill.toLowerCase()) ? 2 : 0),
      0
    ) + jdKeywords.split(/\s+/).filter((w) => projText.includes(w)).length;
    return { proj, score };
  });
  scoredProjects.sort((a, b) => b.score - a.score);
  const topProjects = scoredProjects.slice(0, 3).map((s) => s.proj);

  // Filter relevant skills
  const allJdSkills = analysis.technical_skills.map((s) => s.toLowerCase());
  const relevantSkills = [
    ...profile.skills.languages,
    ...profile.skills.frameworks,
    ...profile.skills.databases,
    ...profile.skills.tools,
    ...profile.skills.platforms,
  ].filter(
    (skill) =>
      allJdSkills.some((jds) => skill.toLowerCase().includes(jds) || jds.includes(skill.toLowerCase()))
  );

  let result = `CANDIDATE: ${profile.personal.name}
Current role: ${profile.personal.title}
Education: ${profile.education[0].degree} in ${profile.education[0].field}, ${profile.education[0].institution} (graduating ${profile.education[0].graduation_date})
Summary: ${profile.summary}

TOP RELEVANT EXPERIENCES:`;

  for (const exp of topExperiences) {
    // Pick the 4-5 most relevant highlights
    const scoredHighlights = exp.highlights.map((h) => {
      const hLower = h.toLowerCase();
      const score = jdKeywords.split(/\s+/).filter((w) => hLower.includes(w)).length;
      return { h, score };
    });
    scoredHighlights.sort((a, b) => b.score - a.score);
    const topHighlights = scoredHighlights.slice(0, 5).map((s) => s.h);

    result += `
\n${exp.role} at ${exp.company} (${exp.start_date} – ${exp.end_date}) — ${exp.location}
${exp.description}
Key achievements:
${topHighlights.map((h) => `  - ${h}`).join("\n")}
Impact metrics: ${exp.impact_metrics.join(", ")}`;
  }

  if (topProjects.length > 0) {
    result += `\n\nTOP RELEVANT PROJECTS:`;
    for (const proj of topProjects) {
      result += `\n${proj.name}: ${proj.description}
Tech: ${proj.tech_stack.join(", ")}
${proj.highlights.map((h) => `  - ${h}`).join("\n")}`;
    }
  }

  if (relevantSkills.length > 0) {
    result += `\n\nMATCHING TECHNICAL SKILLS: ${relevantSkills.join(", ")}`;
  }

  result += `\n\nUNIQUE DIFFERENTIATORS:
${profile.narrative.unique_angles.map((a) => `- ${a}`).join("\n")}`;

  return result;
}

export function buildGeneratePrompt(
  analysis: JDAnalysis,
  profile: Profile,
  settings: GenerationSettings
): ChatCompletionMessageParam[] {
  const { words, paragraphs } = LENGTH_MAP[settings.length];
  const curatedProfile = buildCuratedProfile(profile, analysis);

  return [
    {
      role: "system",
      content: `You are an expert cover letter writer. Your task is to write compelling, specific cover letter body paragraphs for a job application.

${curatedProfile}

CAREER GOALS: ${profile.narrative.career_goals}

WRITING RULES:
- Output ONLY the body paragraphs. No header, no date, no "Dear...", no "Sincerely", no signature. Those are added separately.
- Write ${paragraphs} paragraphs, approximately ${words} words total.
- ${TONE_GUIDANCE[settings.tone]}
- ${EMPHASIS_GUIDANCE[settings.emphasis]}

PARAGRAPH STRUCTURE:
1. OPENING HOOK: Connect the candidate's single strongest, most relevant accomplishment to the role's core requirement. Be specific — name the metric, the tool, or the outcome. Do not start with "I am writing to..." or any generic opener.
2. EXPERIENCE DEEP-DIVE: Detail 2-3 quantified achievements from the most relevant experience that directly map to the job's key requirements. Use specific numbers (e.g., "100+ web applications", "95% accuracy", "30+ hours saved monthly").
3. TECHNICAL BRIDGE: Map specific tools, technologies, or methodologies from the candidate's background to what the role demands. Show direct transferability, not just listing skills.
4. MOTIVATION & FIT: Connect a genuine personal interest or value to the company's mission, product, or team. Be specific to THIS company — avoid generic "I'm passionate about technology" statements.
${settings.length === "detailed" ? '5. FORWARD-LOOKING CLOSE: State a specific contribution the candidate wants to make to this team or product. Be concrete about what they will bring.' : ""}

AVOID THESE PHRASES: ${profile.writing_preferences.avoid_phrases.map((p) => `"${p}"`).join(", ")}

ADDITIONAL RULES:
- Never repeat the job description back. Show understanding through relevance, not parroting.
- Sound like a real person. Vary sentence length. Use em-dashes for emphasis.
- Every claim must be backed by a specific example or number from the candidate's background.
- Do not fabricate achievements — use only what is provided in the candidate background above.`,
    },
    {
      role: "user",
      content: `Write cover letter body paragraphs for this position:

ROLE: ${analysis.role_title} at ${analysis.company_name}
LEVEL: ${analysis.experience_level}
INDUSTRY: ${analysis.industry}

KEY REQUIREMENTS:
${analysis.key_requirements.map((r) => `- ${r}`).join("\n")}

PREFERRED QUALIFICATIONS:
${analysis.preferred_qualifications.map((q) => `- ${q}`).join("\n")}

TECHNICAL SKILLS NEEDED:
${analysis.technical_skills.map((s) => `- ${s}`).join("\n")}

SOFT SKILLS NEEDED:
${analysis.soft_skills.map((s) => `- ${s}`).join("\n")}

Write the body paragraphs now.`,
    },
  ];
}
