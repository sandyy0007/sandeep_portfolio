import fs from "fs/promises";
import path from "path";
import { PROFILE, SOCIAL_LINKS } from "../src/data/profile";
import { SKILL_CATEGORIES, ENGINEERING_CAPABILITIES } from "../src/data/skills";
import { PROJECTS } from "../src/data/projects";
import { EXPERIENCE } from "../src/data/experience";
import { EDUCATION } from "../src/data/education";
import { EVIDENCE_ITEMS } from "../src/data/certifications";
import { ACHIEVEMENTS, JOURNEY_TIMELINE } from "../src/data/achievements";
import { RESEARCH_PAPERS } from "../src/data/research";

const CONTENT_DIR = path.join(process.cwd(), "content");

const DEFAULT_HERO_DESIGNATIONS = [
  "Software Developer",
  "Full Stack Developer",
  "Web Developer",
  "NPTEL Discipline Star",
  "Open to Work",
  "Computer Science Engineer",
  "AI/ML Enthusiast",
];

const DEFAULT_SECTIONS = [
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

async function writeJson(filename: string, data: unknown) {
  const filePath = path.join(CONTENT_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2) + "\n", "utf-8");
  console.log(`Wrote content/${filename}`);
}

async function main() {
  await fs.mkdir(CONTENT_DIR, { recursive: true });

  await writeJson("profile.json", {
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
    domains: [...PROFILE.domains],
    socialLinks: SOCIAL_LINKS.map((s) => ({ ...s })),
    engineeringCapabilities: ENGINEERING_CAPABILITIES.map((c) => ({ ...c })),
    customFields: [],
  });

  await writeJson("hero.json", {
    name: PROFILE.name,
    profileImage: PROFILE.profileImage,
    designations: DEFAULT_HERO_DESIGNATIONS,
  });

  await writeJson(
    "skills.json",
    SKILL_CATEGORIES.map((s, idx) => ({
      id: `skill-${idx + 1}`,
      slug: s.category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      category: s.category,
      summary: s.summary,
      items: s.items,
      customFields: [],
      displayOrder: idx,
      publishStatus: "PUBLISHED",
    }))
  );

  await writeJson(
    "projects.json",
    PROJECTS.map((p, idx) => ({
      id: p.id,
      slug: p.id,
      title: p.title,
      subtitle: p.subtitle,
      category: p.category,
      featured: p.featured,
      overview: p.overview,
      problemStatement: p.problemStatement,
      proposedSolution: p.proposedSolution,
      architecture: p.architecture,
      techStack: p.techStack,
      keyFeatures: p.keyFeatures,
      myContribution: p.myContribution,
      teamType: p.teamType,
      challenges: p.challenges,
      statusLabel: p.status,
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl ?? null,
      imageUrl: null,
      startDate: null,
      endDate: null,
      highlights: p.highlights,
      customFields: [],
      displayOrder: idx,
      publishStatus: "PUBLISHED",
    }))
  );

  await writeJson(
    "experience.json",
    EXPERIENCE.map((e, idx) => ({
      id: e.id,
      slug: e.id,
      organization: e.organization,
      role: e.role,
      employmentType: null,
      domain: e.domain,
      duration: e.duration,
      startDate: null,
      endDate: null,
      isCurrent: e.duration.toLowerCase().includes("present"),
      location: e.location,
      description: null,
      responsibilities: e.responsibilities,
      technologies: e.technologies,
      achievements: e.achievements,
      evidencePath: e.evidencePath ?? null,
      verificationUrl: e.verificationUrl ?? null,
      credentialId: e.credentialId ?? null,
      verificationStatus: e.verificationStatus,
      customFields: [],
      displayOrder: idx,
      publishStatus: "PUBLISHED",
    }))
  );

  await writeJson(
    "education.json",
    EDUCATION.map((ed, idx) => ({
      id: ed.id,
      slug: ed.id,
      institution: ed.institution,
      affiliation: ed.affiliation ?? null,
      degree: ed.degree,
      duration: ed.duration,
      scoreLabel: ed.scoreLabel,
      scoreValue: ed.scoreValue,
      highlights: ed.highlights,
      customFields: [],
      displayOrder: idx,
      publishStatus: "PUBLISHED",
    }))
  );

  await writeJson(
    "certifications.json",
    EVIDENCE_ITEMS.map((c, idx) => ({
      id: c.id,
      slug: c.id,
      title: c.title,
      issuer: c.issuer,
      category: c.category,
      date: c.date,
      scoreOrDetail: c.scoreOrDetail ?? null,
      documentPath: c.documentPath ?? null,
      fileType: c.fileType ?? null,
      verificationUrl: c.verificationUrl ?? null,
      credentialId: c.credentialId ?? null,
      verificationStatus: c.verificationStatus,
      customFields: [],
      displayOrder: idx,
      publishStatus: "PUBLISHED",
    }))
  );

  await writeJson(
    "achievements.json",
    ACHIEVEMENTS.map((a, idx) => ({
      id: a.id,
      slug: a.id,
      title: a.title,
      category: a.category,
      date: a.date,
      description: a.description,
      evidencePath: a.evidencePath ?? null,
      verificationUrl: a.verificationUrl ?? null,
      verificationStatus: a.verificationStatus,
      customFields: [],
      displayOrder: idx,
      publishStatus: "PUBLISHED",
    }))
  );

  await writeJson(
    "research.json",
    RESEARCH_PAPERS.map((r, idx) => ({
      id: r.id,
      slug: r.id,
      title: r.title,
      authors: r.authors,
      researchArea: r.researchArea,
      abstract: r.abstract,
      technicalContribution: r.technicalContribution,
      statusLabel: r.status,
      conferenceInfo: r.conferenceInfo ?? null,
      pdfPath: r.pdfPath ?? null,
      verificationStatus: r.verificationStatus,
      customFields: [],
      displayOrder: idx,
      publishStatus: "PUBLISHED",
    }))
  );

  await writeJson("custom-sections.json", []);

  const codingProfiles = SOCIAL_LINKS.filter((s) =>
    ["GitHub", "LeetCode", "GeeksforGeeks", "Codolio"].includes(s.name)
  ).map((s, idx) => ({
    id: s.name.toLowerCase(),
    slug: s.name.toLowerCase(),
    platform: s.name,
    username: s.handle,
    profileUrl: s.url,
    badgeLabel: s.verified ? "Verified" : null,
    statsSummary: null,
    customFields: [],
    displayOrder: idx,
    publishStatus: "PUBLISHED",
  }));

  const timeline = JOURNEY_TIMELINE.map((t, idx) => ({
    ...t,
    slug: t.id,
    customFields: [],
    displayOrder: idx,
    publishStatus: "PUBLISHED",
  }));

  await writeJson("navigation.json", {
    sections: DEFAULT_SECTIONS,
    timeline,
    codingProfiles,
  });

  console.log("All 11 content JSON files generated successfully.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
