import type { Profile, JDAnalysis, CoverLetterData } from "@/types";

export function buildCoverLetterData(
  profile: Profile,
  analysis: JDAnalysis,
  body: string
): CoverLetterData {
  const today = new Date();
  const date = today.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return {
    name: profile.personal.name,
    phone: profile.personal.phone || "",
    email: profile.personal.email,
    linkedin: profile.personal.linkedin || "",
    github: profile.personal.github || "",
    website: profile.personal.website || "",
    date,
    companyName: analysis.company_name,
    roleTitle: analysis.role_title,
    body,
  };
}
