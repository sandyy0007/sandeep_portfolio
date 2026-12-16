import fs from "fs/promises";
import path from "path";
import { unstable_cache } from "next/cache";
import { readContentJson } from "@/lib/github-storage";
import { NavigationFile } from "@/lib/json-cms";
import { PROFILE, SOCIAL_LINKS } from "@/data/profile";
import { SKILL_CATEGORIES, ENGINEERING_CAPABILITIES } from "@/data/skills";
import { PROJECTS } from "@/data/projects";
import { EXPERIENCE } from "@/data/experience";
import { EDUCATION } from "@/data/education";
import { EVIDENCE_ITEMS } from "@/data/certifications";
import { ACHIEVEMENTS, JOURNEY_TIMELINE } from "@/data/achievements";
import { RESEARCH_PAPERS } from "@/data/research";
import {
  AchievementItem,
  EducationItem,
  EvidenceItem,
  ExperienceItem,
  ProjectCaseStudy,
  ResearchPaper,
  TimelineEvent,
  VerificationStatus,
} from "@/types";
import {
  CustomFieldItem,
  CustomSectionData,
  HeroSlideshowImage,
  SectionSettingData,
  SiteProfileData,
} from "@/types/cms";

export interface PublicPortfolioData {
  profile: SiteProfileData;
  sections: SectionSettingData[];
  skills: {
    id: string;
    category: string;
    summary: string;
    items: { name: string; level?: string }[];
    customFields: CustomFieldItem[];
  }[];
  projects: (ProjectCaseStudy & {
    imageUrl?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    customFields?: CustomFieldItem[];
  })[];
  experiences: (ExperienceItem & {
    employmentType?: string | null;
    description?: string | null;
    customFields?: CustomFieldItem[];
  })[];
  education: (EducationItem & { customFields?: CustomFieldItem[] })[];
  certifications: (EvidenceItem & { customFields?: CustomFieldItem[] })[];
  achievements: (AchievementItem & { customFields?: CustomFieldItem[] })[];
  research: (ResearchPaper & { customFields?: CustomFieldItem[] })[];
  timeline: (TimelineEvent & { customFields?: CustomFieldItem[] })[];
  codingProfiles: {
    id: string;
    platform: string;
    username: string;
    profileUrl: string;
    badgeLabel?: string | null;
    statsSummary?: string | null;
    customFields?: CustomFieldItem[];
  }[];
  customSections: CustomSectionData[];
}

const DEFAULT_SECTIONS: SectionSettingData[] = [
  { id: "hero", key: "hero", label: "Hero", navLabel: "Home", href: "#home", isVisible: true, showInNav: true, displayOrder: 0, isCustom: false },
  { id: "about", key: "about", label: "About", navLabel: "About", href: "#about", isVisible: true, showInNav: true, displayOrder: 1, isCustom: false },
  { id: "skills", key: "skills", label: "Skills", navLabel: "Skills", href: "#skills", isVisible: true, showInNav: true, displayOrder: 2, isCustom: false },
  { id: "projects", key: "projects", label: "Projects", navLabel: "Projects", href: "#projects", isVisible: true, showInNav: true, displayOrder: 3, isCustom: false },
  { id: "experience", key: "experience", label: "Experience", navLabel: "Experience", href: "#experience", isVisible: true, showInNav: true, displayOrder: 4, isCustom: false },
  { id: "education", key: "education", label: "Education", navLabel: "Education", href: "#education", isVisible: true, showInNav: false, displayOrder: 5, isCustom: false },
  { id: "timeline", key: "timeline", label: "Timeline", navLabel: "Timeline", href: "#timeline", isVisible: true, showInNav: false, displayOrder: 6, isCustom: false },
  { id: "evidence", key: "evidence", label: "Certifications & Evidence", navLabel: "Evidence", href: "#evidence", isVisible: true, showInNav: true, displayOrder: 7, isCustom: false },
  { id: "achievements", key: "achievements", label: "Achievements", navLabel: "Achievements", href: "#achievements", isVisible: true, showInNav: false, displayOrder: 8, isCustom: false },
  { id: "research", key: "research", label: "Research Papers", navLabel: "Research", href: "#research", isVisible: true, showInNav: true, displayOrder: 9, isCustom: false },
  { id: "profiles", key: "profiles", label: "Coding Profiles", navLabel: "Profiles", href: "#profiles", isVisible: true, showInNav: false, displayOrder: 10, isCustom: false },
  { id: "resume", key: "resume", label: "Resume", navLabel: "Resume", href: "#resume", isVisible: true, showInNav: false, displayOrder: 11, isCustom: false },
  { id: "contact", key: "contact", label: "Contact", navLabel: "Contact", href: "#contact", isVisible: true, showInNav: true, displayOrder: 12, isCustom: false },
];

export function getFallbackPortfolioData(): PublicPortfolioData {
  return {
    profile: {
      name: PROFILE.name,
      role: PROFILE.role,
      tagline: PROFILE.tagline,
      location: PROFILE.location,
      availability: PROFILE.availability,
      email: PROFILE.email,
      altEmail: PROFILE.altEmail,
      profileImage: PROFILE.profileImage,
      resumePdfPath: PROFILE.resumePdfPath,
      aboutSummary: PROFILE.about.summary,
      aboutPhilosophy: PROFILE.about.philosophy,
      aboutProblemSolving: PROFILE.about.problemSolving,
      aboutGoals: PROFILE.about.goals,
      heroDesignations: [
        "Software Developer",
        "Full Stack Developer",
        "Web Developer",
        "NPTEL Discipline Star",
        "Open to Work",
        "Computer Science Engineer",
        "AI/ML Enthusiast",
      ],
      heroSlideshowImages: [],
      domains: [...PROFILE.domains],
      socialLinks: SOCIAL_LINKS.map((s) => ({ ...s })),
      engineeringCapabilities: ENGINEERING_CAPABILITIES.map((c) => ({ ...c })),
      customFields: [],
    },
    sections: DEFAULT_SECTIONS,
    skills: SKILL_CATEGORIES.map((s, idx) => ({
      id: `skill-${idx + 1}`,
      category: s.category,
      summary: s.summary,
      items: s.items,
      customFields: [],
    })),
    projects: PROJECTS,
    experiences: EXPERIENCE,
    education: EDUCATION,
    certifications: EVIDENCE_ITEMS,
    achievements: ACHIEVEMENTS,
    research: RESEARCH_PAPERS,
    timeline: JOURNEY_TIMELINE,
    codingProfiles: SOCIAL_LINKS.filter((s) =>
      ["GitHub", "LeetCode", "GeeksforGeeks", "Codolio"].includes(s.name)
    ).map((s) => ({
      id: s.name.toLowerCase(),
      platform: s.name,
      username: s.handle,
      profileUrl: s.url,
      badgeLabel: s.verified ? "Verified" : null,
    })),
    customSections: [],
  };
}

function publishedSorted<T extends { publishStatus?: string; displayOrder?: number }>(
  items: T[]
): T[] {
  return [...items]
    .filter((i) => i.publishStatus !== "DRAFT")
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

async function fetchPortfolioFromContent(): Promise<PublicPortfolioData> {
  try {
    const [
      profileJson,
      heroJson,
      navJson,
      skillsJson,
      projectsJson,
      experienceJson,
      educationJson,
      certificationsJson,
      achievementsJson,
      researchJson,
      customSectionsJson,
    ] = await Promise.all([
      readContentJson<Omit<SiteProfileData, "heroDesignations">>("profile.json"),
      readContentJson<{
        name: string;
        profileImage: string;
        designations: string[];
        slideshowImages?: HeroSlideshowImage[];
      }>("hero.json"),
      readContentJson<NavigationFile>("navigation.json"),
      readContentJson<Record<string, unknown>[]>("skills.json"),
      readContentJson<Record<string, unknown>[]>("projects.json"),
      readContentJson<Record<string, unknown>[]>("experience.json"),
      readContentJson<Record<string, unknown>[]>("education.json"),
      readContentJson<Record<string, unknown>[]>("certifications.json"),
      readContentJson<Record<string, unknown>[]>("achievements.json"),
      readContentJson<Record<string, unknown>[]>("research.json"),
      readContentJson<CustomSectionData[]>("custom-sections.json"),
    ]);

    let slideshowImages = heroJson.slideshowImages;
    if (slideshowImages === undefined) {
      try {
        const localHeroRaw = await fs.readFile(
          path.join(process.cwd(), "content", "hero.json"),
          "utf-8"
        );
        const localHero = JSON.parse(localHeroRaw) as {
          slideshowImages?: HeroSlideshowImage[];
        };
        slideshowImages = localHero.slideshowImages || [];
      } catch {
        slideshowImages = [];
      }
    }

    return {
      profile: {
        ...profileJson,
        name: heroJson.name || profileJson.name,
        profileImage: heroJson.profileImage || profileJson.profileImage,
        heroDesignations: heroJson.designations || [],
        heroSlideshowImages: slideshowImages,
        customFields: profileJson.customFields || [],
      },
      sections: [...(navJson.sections || DEFAULT_SECTIONS)].sort(
        (a, b) => a.displayOrder - b.displayOrder
      ),
      skills: publishedSorted(skillsJson).map((s) => ({
        id: String(s.id),
        category: String(s.category),
        summary: String(s.summary),
        items: (s.items as { name: string; level?: string }[]) || [],
        customFields: (s.customFields as CustomFieldItem[]) || [],
      })),
      projects: publishedSorted(projectsJson).map((p) => ({
        id: String(p.id),
        title: String(p.title),
        subtitle: String(p.subtitle),
        category: p.category as ProjectCaseStudy["category"],
        featured: Boolean(p.featured),
        overview: String(p.overview),
        problemStatement: String(p.problemStatement),
        proposedSolution: String(p.proposedSolution),
        architecture: (p.architecture as string[]) || [],
        techStack: (p.techStack as string[]) || [],
        keyFeatures: (p.keyFeatures as string[]) || [],
        myContribution: String(p.myContribution),
        teamType: p.teamType as ProjectCaseStudy["teamType"],
        challenges: String(p.challenges),
        status: String(p.statusLabel || "Completed") as ProjectCaseStudy["status"],
        githubUrl: String(p.githubUrl || ""),
        liveUrl: p.liveUrl ? String(p.liveUrl) : undefined,
        imageUrl: p.imageUrl ? String(p.imageUrl) : null,
        startDate: p.startDate ? String(p.startDate) : null,
        endDate: p.endDate ? String(p.endDate) : null,
        highlights: (p.highlights as string[]) || [],
        customFields: (p.customFields as CustomFieldItem[]) || [],
      })),
      experiences: publishedSorted(experienceJson).map((e) => ({
        id: String(e.id),
        organization: String(e.organization),
        role: String(e.role),
        employmentType: e.employmentType ? String(e.employmentType) : null,
        domain: String(e.domain),
        duration: String(e.duration),
        location: String(e.location),
        description: e.description ? String(e.description) : null,
        responsibilities: (e.responsibilities as string[]) || [],
        technologies: (e.technologies as string[]) || [],
        achievements: (e.achievements as string[]) || [],
        evidencePath: e.evidencePath ? String(e.evidencePath) : undefined,
        verificationUrl: e.verificationUrl ? String(e.verificationUrl) : undefined,
        credentialId: e.credentialId ? String(e.credentialId) : undefined,
        verificationStatus: (e.verificationStatus || "verified") as VerificationStatus,
        customFields: (e.customFields as CustomFieldItem[]) || [],
      })),
      education: publishedSorted(educationJson).map((ed) => ({
        id: String(ed.id),
        institution: String(ed.institution),
        affiliation: ed.affiliation ? String(ed.affiliation) : undefined,
        degree: String(ed.degree),
        duration: String(ed.duration),
        scoreLabel: String(ed.scoreLabel),
        scoreValue: String(ed.scoreValue),
        highlights: (ed.highlights as string[]) || [],
        customFields: (ed.customFields as CustomFieldItem[]) || [],
      })),
      certifications: publishedSorted(certificationsJson).map((c) => ({
        id: String(c.id),
        title: String(c.title),
        issuer: String(c.issuer),
        category: c.category as EvidenceItem["category"],
        date: String(c.date),
        scoreOrDetail: c.scoreOrDetail ? String(c.scoreOrDetail) : undefined,
        documentPath: c.documentPath ? String(c.documentPath) : undefined,
        fileType: (c.fileType as "pdf" | "image" | undefined) || undefined,
        verificationUrl: c.verificationUrl ? String(c.verificationUrl) : undefined,
        credentialId: c.credentialId ? String(c.credentialId) : undefined,
        verificationStatus: (c.verificationStatus || "verified") as VerificationStatus,
        customFields: (c.customFields as CustomFieldItem[]) || [],
      })),
      achievements: publishedSorted(achievementsJson).map((a) => ({
        id: String(a.id),
        title: String(a.title),
        category: a.category as AchievementItem["category"],
        date: String(a.date),
        description: String(a.description),
        evidencePath: a.evidencePath ? String(a.evidencePath) : undefined,
        verificationUrl: a.verificationUrl ? String(a.verificationUrl) : undefined,
        verificationStatus: (a.verificationStatus || "verified") as VerificationStatus,
        customFields: (a.customFields as CustomFieldItem[]) || [],
      })),
      research: publishedSorted(researchJson).map((r) => ({
        id: String(r.id),
        title: String(r.title),
        authors: (r.authors as string[]) || [],
        researchArea: String(r.researchArea),
        abstract: String(r.abstract),
        technicalContribution: String(r.technicalContribution),
        status: String(r.statusLabel || "Manuscript Ready") as ResearchPaper["status"],
        conferenceInfo: r.conferenceInfo ? String(r.conferenceInfo) : undefined,
        pdfPath: r.pdfPath ? String(r.pdfPath) : undefined,
        verificationStatus: (r.verificationStatus || "verified") as VerificationStatus,
        customFields: (r.customFields as CustomFieldItem[]) || [],
      })),
      timeline: publishedSorted(navJson.timeline || []).map((t) => ({
        id: String(t.id),
        date: String(t.date),
        title: String(t.title),
        subtitle: String(t.subtitle),
        type: t.type as TimelineEvent["type"],
        description: String(t.description),
        customFields: (t.customFields as CustomFieldItem[]) || [],
      })),
      codingProfiles: publishedSorted(navJson.codingProfiles || []).map((cp) => ({
        id: String(cp.id),
        platform: String(cp.platform),
        username: String(cp.username),
        profileUrl: String(cp.profileUrl),
        badgeLabel: cp.badgeLabel ? String(cp.badgeLabel) : null,
        statsSummary: cp.statsSummary ? String(cp.statsSummary) : null,
        customFields: (cp.customFields as CustomFieldItem[]) || [],
      })),
      customSections: publishedSorted(customSectionsJson).map((cs) => ({
        ...cs,
        entries: publishedSorted(cs.entries || []),
      })),
    };
  } catch (err) {
    console.warn("Content JSON read fallback:", err);
    return getFallbackPortfolioData();
  }
}

export const getPortfolioData = unstable_cache(
  fetchPortfolioFromContent,
  ["public-portfolio-data"],
  {
    tags: ["portfolio"],
    revalidate: 60,
  }
);
