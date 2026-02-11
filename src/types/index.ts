export interface Profile {
  personal: {
    name: string;
    title: string;
    location: string;
    email: string;
    phone?: string;
    website?: string;
    linkedin?: string;
    github?: string;
  };
  summary: string;
  experiences: Experience[];
  projects: Project[];
  education: Education[];
  skills: SkillSet;
  narrative: {
    origin_story: string;
    career_goals: string;
    values: string[];
    unique_angles: string[];
  };
  writing_preferences: {
    default_tone: "professional" | "conversational" | "confident";
    avoid_phrases: string[];
    preferred_opening_style: string;
    preferred_closing_style: string;
  };
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  type: "full-time" | "internship" | "freelance" | "contract";
  start_date: string;
  end_date: string | "present";
  location: string;
  description: string;
  highlights: string[];
  skills_used: string[];
  impact_metrics: string[];
  keywords: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  tech_stack: string[];
  highlights: string[];
  url?: string;
  github_url?: string;
  keywords: string[];
}

export interface Education {
  institution: string;
  degree: string;
  field: string;
  graduation_date: string;
  gpa?: string;
  relevant_coursework: string[];
  honors: string[];
}

export interface SkillSet {
  languages: string[];
  frameworks: string[];
  databases: string[];
  tools: string[];
  platforms: string[];
  soft_skills: string[];
  spoken_languages: string[];
}

export interface JDAnalysis {
  role_title: string;
  company_name: string;
  key_requirements: string[];
  preferred_qualifications: string[];
  technical_skills: string[];
  soft_skills: string[];
  experience_level: string;
  industry: string;
}

export interface GenerationSettings {
  tone: "professional" | "conversational" | "confident" | "enthusiastic";
  length: "concise" | "standard" | "detailed";
  emphasis: "technical" | "leadership" | "creative" | "balanced";
}

export interface CoverLetterData {
  name: string;
  phone: string;
  email: string;
  linkedin: string;
  github: string;
  website: string;
  date: string;
  companyName: string;
  roleTitle: string;
  body: string;
}
