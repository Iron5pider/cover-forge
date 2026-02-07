# CoverForge — AI Cover Letter Generator

## Personal Webapp for Armaan Sood

---

## 1. Problem Statement

Applying for jobs requires tailored cover letters that map **specific personal experiences** to **specific job requirements**. This is tedious, repetitive, and mentally draining — especially at scale during an active job search. Generic AI tools (ChatGPT, etc.) require re-pasting your resume every session and produce bland, templated output.

**CoverForge** is a personal-use webapp that already knows who you are. You paste a job description, and it generates a cover letter that intelligently selects and frames the most relevant experiences from your background — no re-explaining yourself every time.

---

## 2. Core Architecture

### 2.1 High-Level Flow

```
┌─────────────────────────────────────────────────────────┐
│                     USER INTERFACE                       │
│                                                         │
│  ┌─────────────┐   ┌──────────────┐   ┌──────────────┐ │
│  │ Paste Job   │──▶│  Configure   │──▶│   Review &   │ │
│  │ Description │   │  Generation  │   │   Export      │ │
│  └─────────────┘   └──────────────┘   └──────────────┘ │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                    API LAYER (Next.js)                   │
│                                                         │
│  ┌─────────────────┐   ┌─────────────────────────────┐  │
│  │  /api/analyze    │   │  /api/generate              │  │
│  │  Parse JD into   │   │  Match experiences to JD    │  │
│  │  structured      │   │  Generate tailored letter   │  │
│  │  requirements    │   │  Stream response to client  │  │
│  └─────────────────┘   └─────────────────────────────┘  │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                   DATA LAYER                            │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ profile.json │  │ localStorage │  │ Nebius API   │  │
│  │ (experience  │  │ (history,    │  │ (LLM         │  │
│  │  knowledge   │  │  saved       │  │  inference)  │  │
│  │  base)       │  │  letters)    │  │              │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### 2.2 Why This Architecture

- **No database needed.** This is a personal tool — localStorage for history, a JSON file for your profile. Zero infrastructure cost, zero maintenance.
- **Streaming responses.** Cover letters are ~400 words. Streaming makes the 3-5 second generation feel instant and engaging.
- **Two-phase generation.** Separating JD analysis from letter writing produces significantly better output than a single monolithic prompt.

---

## 3. Tech Stack

| Layer          | Technology                  | Rationale                                                                 |
| -------------- | --------------------------- | ------------------------------------------------------------------------- |
| Framework      | Next.js 14+ (App Router)    | Already in your wheelhouse. API routes + React in one project.            |
| Language       | TypeScript                  | Type safety for the profile data model and API contracts.                 |
| Styling        | Tailwind CSS + shadcn/ui    | Rapid UI development. shadcn gives polished components without bloat.     |
| LLM Provider   | Nebius AI (Token Factory)   | $25 credits. OpenAI-compatible API. DeepSeek V3.2 or Llama 3.1 70B.      |
| LLM SDK        | OpenAI Node SDK             | Works with Nebius out of the box — just change `baseURL`.                 |
| PDF Export     | `@react-pdf/renderer`       | Generates real PDFs client-side. Professional formatting control.         |
| Markdown       | `react-markdown`            | For rendering/previewing the generated letter before export.              |
| Persistence    | localStorage                | Simple, no backend needed. Stores generation history.                     |
| Deployment     | Netlify                     | You already use it. Next.js SSR support is solid.                         |

### 3.1 Model Selection Strategy

For cover letter generation, you want **strong instruction following + good writing quality** at **low cost**. Recommended options on Nebius:

| Model                | Strengths                              | Cost (per 1M tokens) | Recommendation    |
| -------------------- | -------------------------------------- | --------------------- | ----------------- |
| DeepSeek V3.2        | Highest intelligence on Nebius         | ~$0.50-1.00 blended   | **Primary model** |
| Llama 3.1 70B Fast   | Good quality, very fast                | ~$0.20 blended        | Fallback / drafts |
| Kimi K2 Thinking     | Strong reasoning, 262k context         | Higher                | Overkill for this |

**Estimated cost per cover letter:** ~2,000 tokens input + ~800 tokens output ≈ **$0.001–$0.003 per letter.** Your $25 could generate **8,000–25,000 cover letters.**

---

## 4. Data Model

### 4.1 Profile Schema (`profile.json`)

This is the heart of the app. A well-structured profile means the AI can intelligently select and frame experiences.

```typescript
interface Profile {
  personal: {
    name: string;
    title: string;              // "Software Engineer"
    location: string;           // "Tempe, AZ"
    email: string;
    phone?: string;
    website?: string;           // "armaansood.dev"
    linkedin?: string;
    github?: string;
  };

  summary: string;              // 2-3 sentence professional identity

  experiences: Experience[];    // Work history
  projects: Project[];          // Personal/academic projects
  education: Education[];
  skills: SkillSet;
  certifications: string[];

  narrative: {
    origin_story: string;       // Your journey (India → ASU → SWE)
    career_goals: string;       // What you're working toward
    values: string[];           // What matters to you professionally
    unique_angles: string[];    // Differentiators (bilingual, design + code, etc.)
  };

  writing_preferences: {
    default_tone: "professional" | "conversational" | "confident";
    avoid_phrases: string[];     // e.g., "I am writing to express my interest..."
    preferred_opening_style: string;
    preferred_closing_style: string;
  };
}

interface Experience {
  id: string;
  company: string;
  role: string;
  type: "full-time" | "internship" | "freelance" | "contract";
  start_date: string;
  end_date: string | "present";
  location: string;
  description: string;
  highlights: string[];          // Bullet-point achievements
  skills_used: string[];         // Tags for matching
  impact_metrics: string[];      // Quantified results
  keywords: string[];            // Additional matching terms
}

interface Project {
  id: string;
  name: string;
  description: string;
  tech_stack: string[];
  highlights: string[];
  url?: string;
  github_url?: string;
  keywords: string[];
}

interface Education {
  institution: string;
  degree: string;
  field: string;
  graduation_date: string;
  gpa?: string;
  relevant_coursework: string[];
  honors: string[];
}

interface SkillSet {
  languages: string[];          // Programming languages
  frameworks: string[];
  databases: string[];
  tools: string[];
  platforms: string[];
  soft_skills: string[];
  spoken_languages: string[];
}
```

### 4.2 Generation History Schema

```typescript
interface GenerationRecord {
  id: string;                    // UUID
  created_at: string;            // ISO timestamp
  job_title: string;             // Extracted from JD
  company: string;               // Extracted from JD
  job_description: string;       // Raw input
  analysis: JDAnalysis;          // Parsed requirements
  settings: GenerationSettings;  // Tone, length, emphasis
  cover_letter: string;          // Generated output
  edited_letter?: string;        // User-modified version
  is_favorite: boolean;
  notes?: string;                // User annotations
}

interface JDAnalysis {
  role_title: string;
  company_name: string;
  key_requirements: string[];
  preferred_qualifications: string[];
  technical_skills: string[];
  soft_skills: string[];
  experience_level: string;
  industry: string;
  matched_experiences: string[]; // IDs from profile that matched
  match_reasoning: string;       // Why these experiences were selected
}

interface GenerationSettings {
  tone: "professional" | "conversational" | "confident" | "enthusiastic";
  length: "concise" | "standard" | "detailed";
  emphasis: "technical" | "leadership" | "creative" | "balanced";
  model: string;
}
```

---

## 5. Prompt Engineering Strategy

This is the **most critical part** of the entire app. The prompts determine output quality.

### 5.1 Two-Phase Approach

**Phase 1: JD Analysis** (fast, structured output)

```
SYSTEM: You are a job description analyzer. Parse the following job description
and extract structured information. Return ONLY valid JSON.

Extract:
- role_title
- company_name
- key_requirements (must-haves)
- preferred_qualifications (nice-to-haves)
- technical_skills (specific technologies mentioned)
- soft_skills (interpersonal/leadership qualities)
- experience_level (entry/mid/senior)
- industry
- culture_signals (any hints about company culture)

JOB DESCRIPTION:
{job_description}
```

**Phase 2: Cover Letter Generation** (uses analysis + profile)

```
SYSTEM: You are a cover letter writer for {name}, a {title} based in {location}.

PROFILE CONTEXT:
{serialized profile data — experiences, projects, skills, narrative}

JD ANALYSIS:
{structured output from Phase 1}

MATCHED EXPERIENCES:
{pre-selected relevant experiences based on skill overlap}

INSTRUCTIONS:
- Write a cover letter that maps {name}'s specific experiences to this role's requirements.
- Lead with the most compelling match between their background and the role.
- Include 2-3 specific, quantified achievements that directly relate to the job requirements.
- Tone: {selected_tone}
- Length: {selected_length} (~{word_count} words)
- Do NOT use generic phrases like "I am writing to express my interest" or
  "I believe I would be a great fit."
- Do NOT repeat the job description back. Show understanding through relevance, not parroting.
- Sound like a real person, not a template.
- End with a specific, forward-looking statement about what {name} wants to contribute.

WRITING STYLE PREFERENCES:
{writing_preferences from profile}

Generate the cover letter now.
```

### 5.2 Experience Matching Logic

Before sending to the LLM, the app performs **client-side pre-matching** to select the most relevant experiences:

```typescript
function matchExperiences(profile: Profile, analysis: JDAnalysis): MatchedExperience[] {
  // 1. Score each experience by keyword overlap with JD requirements
  // 2. Score projects similarly
  // 3. Rank by relevance score
  // 4. Select top 3-5 experiences + top 2-3 projects
  // 5. Include match reasoning for the prompt
}
```

This prevents the LLM from having to process your entire career history and focuses it on what matters. It also keeps token usage low.

---

## 6. UI/UX Design

### 6.1 Page Structure

```
/                          → Dashboard (recent generations + quick generate)
/generate                  → Main generation flow (3-step wizard)
/history                   → All past generations, searchable
/history/[id]              → View/edit a specific generation
/profile                   → View/edit your experience data
```

### 6.2 Main Generation Flow (`/generate`)

**Step 1 — Input**
```
┌──────────────────────────────────────────────────┐
│  Paste Job Description                           │
│  ┌────────────────────────────────────────────┐  │
│  │                                            │  │
│  │  [Large textarea]                          │  │
│  │                                            │  │
│  │                                            │  │
│  └────────────────────────────────────────────┘  │
│                                                  │
│  ┌─── Generation Settings ─────────────────────┐ │
│  │ Tone:     [Professional ▾]                  │ │
│  │ Length:   [Standard ▾]                      │ │
│  │ Emphasis: [Balanced ▾]                      │ │
│  └─────────────────────────────────────────────┘ │
│                                                  │
│              [ Analyze & Generate ]               │
└──────────────────────────────────────────────────┘
```

**Step 2 — Analysis Preview** (shown while letter generates)
```
┌──────────────────────────────────────────────────┐
│  JD Analysis                                     │
│                                                  │
│  Role: Senior Frontend Engineer @ Stripe         │
│  Level: Mid-Senior                               │
│                                                  │
│  Key Requirements:          Your Matches:        │
│  ├ React/TypeScript    ←→   Click2Craft, PKMS   │
│  ├ Design systems      ←→   100+ app portfolio  │
│  ├ Performance tuning  ←→   95% accuracy system │
│  └ Mentorship          ←→   Team lead exp       │
│                                                  │
│  ✓ 4/5 key requirements matched                  │
└──────────────────────────────────────────────────┘
```

**Step 3 — Generated Letter**
```
┌──────────────────────────────────────────────────┐
│  ┌─ Preview ──────────────────────────────────┐  │
│  │                                            │  │
│  │  Dear Hiring Manager,                      │  │
│  │                                            │  │
│  │  [Streamed cover letter content...]        │  │
│  │                                            │  │
│  │                                            │  │
│  └────────────────────────────────────────────┘  │
│                                                  │
│  [ Copy ]  [ Export PDF ]  [ Regenerate ]        │
│  [ Save to History ]  [ Edit ]                   │
└──────────────────────────────────────────────────┘
```

### 6.3 Design Direction

- **Dark theme** (you prefer dark UIs based on your portfolio)
- **Minimal, tool-like aesthetic** — this is a utility, not a marketing site
- Clean typography, generous whitespace
- Accent color for CTAs and match indicators
- No unnecessary animations — speed is the priority

---

## 7. Project File Structure

```
coverforge/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Dashboard
│   │   ├── layout.tsx                  # Root layout + nav
│   │   ├── globals.css                 # Tailwind + custom styles
│   │   ├── generate/
│   │   │   └── page.tsx                # Generation wizard
│   │   ├── history/
│   │   │   ├── page.tsx                # History list
│   │   │   └── [id]/
│   │   │       └── page.tsx            # Single generation view
│   │   ├── profile/
│   │   │   └── page.tsx                # Profile editor
│   │   └── api/
│   │       ├── analyze/
│   │       │   └── route.ts            # JD analysis endpoint
│   │       └── generate/
│   │           └── route.ts            # Cover letter generation endpoint
│   ├── components/
│   │   ├── ui/                         # shadcn/ui components
│   │   ├── JobDescriptionInput.tsx     # Textarea + paste handling
│   │   ├── GenerationSettings.tsx      # Tone/length/emphasis controls
│   │   ├── AnalysisPreview.tsx         # JD breakdown + skill matching
│   │   ├── CoverLetterPreview.tsx      # Streamed output display
│   │   ├── CoverLetterEditor.tsx       # Post-generation editing
│   │   ├── HistoryCard.tsx             # History list item
│   │   ├── MatchIndicator.tsx          # Skill match visualization
│   │   ├── PDFExport.tsx               # PDF generation component
│   │   └── Navbar.tsx                  # Navigation
│   ├── lib/
│   │   ├── nebius.ts                   # Nebius API client (OpenAI SDK wrapper)
│   │   ├── prompts.ts                  # All prompt templates
│   │   ├── matcher.ts                  # Experience-to-JD matching logic
│   │   ├── storage.ts                  # localStorage CRUD helpers
│   │   ├── pdf.ts                      # PDF generation utilities
│   │   └── utils.ts                    # General helpers
│   ├── data/
│   │   └── profile.json                # Your experience knowledge base
│   └── types/
│       └── index.ts                    # All TypeScript interfaces
├── public/
│   └── fonts/                          # Custom fonts if needed
├── .env.local                          # NEBIUS_API_KEY
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── components.json                     # shadcn/ui config
└── README.md
```

---

## 8. Phased Delivery Plan

### Phase 1 — MVP (Today, ~3-4 hours)

**Goal:** Paste a JD → Get a tailored cover letter → Copy it.

| Task                                         | Est. Time |
| -------------------------------------------- | --------- |
| Scaffold Next.js project + Tailwind + shadcn | 15 min    |
| Create TypeScript types                      | 15 min    |
| Build `profile.json` from your resume data   | 30 min    |
| Wire up Nebius API client                    | 15 min    |
| Write prompt templates                       | 30 min    |
| Build `/api/analyze` route                   | 20 min    |
| Build `/api/generate` route (streaming)      | 30 min    |
| Build generation page UI                     | 45 min    |
| Copy-to-clipboard functionality              | 5 min     |
| Basic dark theme + layout                    | 15 min    |
| **Total**                                    | **~3.5h** |

**Deliverable:** Working app where you paste a JD and get a custom cover letter.

### Phase 2 — Polish (Day 2-3)

| Task                                         | Est. Time |
| -------------------------------------------- | --------- |
| Analysis preview (show matched skills)       | 45 min    |
| Generation history (localStorage)            | 45 min    |
| PDF export                                   | 45 min    |
| Post-generation editor                       | 30 min    |
| Dashboard with recent generations            | 30 min    |
| Responsive design pass                       | 30 min    |
| **Total**                                    | **~3.5h** |

**Deliverable:** Full-featured personal tool with history and export.

### Phase 3 — Portfolio-Ready (Day 4-5)

| Task                                         | Est. Time |
| -------------------------------------------- | --------- |
| Profile editor UI                            | 1.5h      |
| Regenerate with different tone/emphasis      | 30 min    |
| Side-by-side comparison view                 | 45 min    |
| Loading states + error handling + edge cases | 30 min    |
| README + screenshots for portfolio           | 30 min    |
| Deploy to Netlify                            | 15 min    |
| **Total**                                    | **~4h**   |

**Deliverable:** Polished, deployable project worthy of your portfolio.

---

## 9. Key Technical Decisions & Rationale

### Why Two API Calls Instead of One?
A single prompt that does analysis + generation produces worse letters because the model tries to do too much at once. Separating them:
1. Produces structured, parseable analysis data
2. Lets you show the user what was matched (builds trust)
3. Gives the generation prompt a cleaner, pre-digested input
4. Allows you to intervene between steps (e.g., manually select/deselect experiences)

### Why Client-Side Experience Matching?
Running a keyword-overlap algorithm before hitting the API means:
1. Fewer tokens sent (only relevant experiences, not your entire history)
2. Lower cost per generation
3. More predictable outputs
4. The user can see/override what was matched

### Why localStorage Over a Database?
This is a **personal tool**. You are the only user. localStorage gives you:
1. Zero infrastructure cost
2. Zero deployment complexity
3. Instant read/write
4. Data lives on your machine
5. Easy to export (JSON dump) if you ever migrate

If you ever want to make it multi-user, adding Supabase or a simple SQLite file takes ~1 hour.

### Why Streaming?
A cover letter is ~400-600 tokens of output. Without streaming, the user stares at a blank screen for 3-5 seconds. With streaming, they see words appear in real-time — it feels fast and gives confidence the tool is working.

---

## 10. Environment Variables

```env
# .env.local
NEBIUS_API_KEY=your_nebius_api_key_here
NEBIUS_MODEL=deepseek-v3.2          # or meta-llama/Meta-Llama-3.1-70B-Instruct
NEBIUS_BASE_URL=https://api.tokenfactory.nebius.com/
```

---

## 11. Risk Mitigation

| Risk                                    | Mitigation                                                        |
| --------------------------------------- | ----------------------------------------------------------------- |
| Nebius API downtime                     | Graceful error handling + option to swap model via env var         |
| Generic/bland output                    | Strong prompt engineering + `avoid_phrases` in profile             |
| Profile data gets stale                 | Profile editor UI in Phase 3 makes updates easy                   |
| Token costs spike unexpectedly          | Client-side matching reduces input tokens; cost tracking in UI    |
| Letters sound too "AI"                  | Writing preferences + tone control + few-shot examples in prompt  |
| Netlify cold starts slow API routes     | Edge runtime for API routes where possible                        |

---

## 12. Future Possibilities (Post-MVP)

These are explicitly **out of scope** for the initial build but worth noting:

- **URL paste to auto-fetch job descriptions** from LinkedIn, Greenhouse, Lever, etc.
- **Multiple profile personas** (SWE focus vs. data engineering focus vs. creative)
- **Cover letter A/B testing** — generate two versions, compare side by side
- **Email integration** — draft directly into Gmail
- **Analytics** — track which letters led to interviews
- **Template library** — save high-performing letters as reusable templates

---

## 13. Success Criteria

The MVP is successful if:

1. ✅ You can paste a real job description and get a cover letter in under 10 seconds
2. ✅ The letter references your actual experiences, not generic filler
3. ✅ The letter is good enough to submit with minor edits (not a full rewrite)
4. ✅ You actually use it for your next job application
5. ✅ Total cost per letter is under $0.01

---

*Ready to build. Let's start with Phase 1.*
