import { CmsModelKey } from "@/lib/json-cms";

export type FormFieldType =
  | "text"
  | "textarea"
  | "boolean"
  | "select"
  | "stringList"
  | "skillItems"
  | "url";

export interface ResourceFieldDef {
  name: string;
  label: string;
  type: FormFieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  defaultValue?: unknown;
}

export interface ResourceConfig {
  model: CmsModelKey;
  title: string;
  description: string;
  primaryField: string;
  secondaryField?: string;
  fields: ResourceFieldDef[];
}

export const RESOURCE_CONFIGS: Record<string, ResourceConfig> = {
  projects: {
    model: "projects",
    title: "Projects",
    description: "Manage engineering projects, case studies, tech stacks, and custom attributes.",
    primaryField: "title",
    secondaryField: "category",
    fields: [
      { name: "title", label: "Project Title", type: "text", required: true },
      { name: "subtitle", label: "Short Description / Subtitle", type: "text", required: true },
      { name: "category", label: "Project Category", type: "select", options: ["Full-Stack", "Mobile", "AI/ML", "Systems & Web"], defaultValue: "Full-Stack" },
      { name: "featured", label: "Featured Project", type: "boolean", defaultValue: false },
      { name: "statusLabel", label: "Project Status", type: "text", defaultValue: "Completed", required: true },
      { name: "teamType", label: "Team Type", type: "text", defaultValue: "Individual", required: true },
      { name: "startDate", label: "Start Date", type: "text", placeholder: "e.g. Jan 2026" },
      { name: "endDate", label: "End Date", type: "text", placeholder: "e.g. Mar 2026 or Present" },
      { name: "overview", label: "Detailed Overview", type: "textarea", required: true },
      { name: "problemStatement", label: "Problem Statement", type: "textarea", required: true },
      { name: "proposedSolution", label: "Proposed Solution", type: "textarea", required: true },
      { name: "myContribution", label: "My Contribution", type: "textarea", required: true },
      { name: "challenges", label: "Engineering Challenges", type: "textarea", required: true },
      { name: "techStack", label: "Technologies (one per line)", type: "stringList", defaultValue: [] },
      { name: "architecture", label: "Architecture Layers (one per line)", type: "stringList", defaultValue: [] },
      { name: "keyFeatures", label: "Key Features (one per line)", type: "stringList", defaultValue: [] },
      { name: "highlights", label: "Metrics / Highlights (one per line)", type: "stringList", defaultValue: [] },
      { name: "githubUrl", label: "GitHub URL", type: "url" },
      { name: "liveUrl", label: "Live Demo URL", type: "url" },
      { name: "imageUrl", label: "Project Image URL", type: "url", placeholder: "Paste URL from Media Library" },
    ],
  },
  experiences: {
    model: "experiences",
    title: "Experience",
    description: "Manage internships, work experience, responsibilities, and verification evidence.",
    primaryField: "organization",
    secondaryField: "role",
    fields: [
      { name: "organization", label: "Company / Organization", type: "text", required: true },
      { name: "role", label: "Role / Title", type: "text", required: true },
      { name: "employmentType", label: "Employment Type", type: "text", placeholder: "e.g. Internship, Full-Time" },
      { name: "domain", label: "Domain", type: "text", required: true },
      { name: "duration", label: "Display Duration", type: "text", required: true, placeholder: "e.g. Aug 2026 – Present" },
      { name: "startDate", label: "Start Date", type: "text" },
      { name: "endDate", label: "End Date", type: "text" },
      { name: "isCurrent", label: "Currently Working Here", type: "boolean", defaultValue: false },
      { name: "location", label: "Location", type: "text", required: true },
      { name: "description", label: "Summary Description", type: "textarea" },
      { name: "responsibilities", label: "Responsibilities (one per line)", type: "stringList", defaultValue: [] },
      { name: "technologies", label: "Technologies (one per line)", type: "stringList", defaultValue: [] },
      { name: "achievements", label: "Achievements (one per line)", type: "stringList", defaultValue: [] },
      { name: "evidencePath", label: "Certificate / Evidence URL", type: "text" },
      { name: "verificationUrl", label: "Verification URL", type: "url" },
      { name: "credentialId", label: "Credential ID", type: "text" },
      { name: "verificationStatus", label: "Verification Status", type: "select", options: ["verified", "self-reported", "in-progress", "pending-evidence"], defaultValue: "verified" },
    ],
  },
  education: {
    model: "education",
    title: "Education",
    description: "Manage degrees, institutions, scores, and academic highlights.",
    primaryField: "degree",
    secondaryField: "institution",
    fields: [
      { name: "institution", label: "Institution", type: "text", required: true },
      { name: "affiliation", label: "Board / University Affiliation", type: "text" },
      { name: "degree", label: "Degree / Program", type: "text", required: true },
      { name: "duration", label: "Duration / Year", type: "text", required: true },
      { name: "scoreLabel", label: "Score Label", type: "text", required: true, defaultValue: "CGPA" },
      { name: "scoreValue", label: "Score Value", type: "text", required: true },
      { name: "highlights", label: "Highlights (one per line)", type: "stringList", defaultValue: [] },
    ],
  },
  skills: {
    model: "skills",
    title: "Skills & Domains",
    description: "Manage skill categories and individual technologies.",
    primaryField: "category",
    secondaryField: "summary",
    fields: [
      { name: "category", label: "Category Name", type: "text", required: true },
      { name: "summary", label: "Category Summary", type: "text", required: true },
      { name: "items", label: "Skills (format: Name | Optional Level, one per line)", type: "skillItems", defaultValue: [] },
    ],
  },
  certifications: {
    model: "certifications",
    title: "Certifications & Evidence",
    description: "Manage NPTEL, Oracle, Google, Cisco, and internship certificates.",
    primaryField: "title",
    secondaryField: "issuer",
    fields: [
      { name: "title", label: "Certificate Title", type: "text", required: true },
      { name: "issuer", label: "Issuer", type: "text", required: true },
      { name: "category", label: "Category", type: "select", options: ["NPTEL", "Oracle", "Internship", "AI & Cloud", "Achievement", "Research", "NSS & Events"], defaultValue: "NPTEL" },
      { name: "date", label: "Date / Semester", type: "text", required: true },
      { name: "scoreOrDetail", label: "Score or Detail", type: "text" },
      { name: "documentPath", label: "Document / Image URL", type: "text" },
      { name: "fileType", label: "File Type", type: "select", options: ["pdf", "image"], defaultValue: "pdf" },
      { name: "verificationUrl", label: "Verification URL", type: "url" },
      { name: "credentialId", label: "Credential ID", type: "text" },
      { name: "verificationStatus", label: "Verification Status", type: "select", options: ["verified", "self-reported", "in-progress", "pending-evidence"], defaultValue: "verified" },
    ],
  },
  achievements: {
    model: "achievements",
    title: "Achievements",
    description: "Manage awards, hackathons, competitive programming milestones, and honors.",
    primaryField: "title",
    secondaryField: "category",
    fields: [
      { name: "title", label: "Achievement Title", type: "text", required: true },
      { name: "category", label: "Category", type: "select", options: ["Academic & NPTEL", "Competitive Programming", "Hackathons & Events", "Leadership & Sports"], defaultValue: "Academic & NPTEL" },
      { name: "date", label: "Date", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea", required: true },
      { name: "evidencePath", label: "Evidence URL", type: "text" },
      { name: "verificationUrl", label: "Verification URL", type: "url" },
      { name: "verificationStatus", label: "Verification Status", type: "select", options: ["verified", "self-reported", "in-progress", "pending-evidence"], defaultValue: "verified" },
    ],
  },
  research: {
    model: "research",
    title: "Research Papers",
    description: "Manage research manuscripts, abstracts, co-authors, and PDFs.",
    primaryField: "title",
    secondaryField: "researchArea",
    fields: [
      { name: "title", label: "Paper Title", type: "text", required: true },
      { name: "authors", label: "Authors (one per line)", type: "stringList", defaultValue: [] },
      { name: "researchArea", label: "Research Area", type: "text", required: true },
      { name: "abstract", label: "Abstract", type: "textarea", required: true },
      { name: "technicalContribution", label: "Technical Contribution", type: "textarea", required: true },
      { name: "statusLabel", label: "Publication Status", type: "select", options: ["Manuscript Ready", "Submitted / Under Review", "Accepted", "Published"], defaultValue: "Manuscript Ready" },
      { name: "conferenceInfo", label: "Conference / Institution Info", type: "text" },
      { name: "pdfPath", label: "Manuscript PDF URL", type: "text" },
      { name: "verificationStatus", label: "Verification Status", type: "select", options: ["verified", "self-reported", "in-progress", "pending-evidence"], defaultValue: "verified" },
    ],
  },
  timeline: {
    model: "timeline",
    title: "Timeline Milestones",
    description: "Manage chronological engineering journey milestones.",
    primaryField: "title",
    secondaryField: "date",
    fields: [
      { name: "date", label: "Date / Period", type: "text", required: true },
      { name: "title", label: "Milestone Title", type: "text", required: true },
      { name: "subtitle", label: "Subtitle", type: "text", required: true },
      { name: "type", label: "Type", type: "select", options: ["education", "internship", "research", "achievement", "project"], defaultValue: "project" },
      { name: "description", label: "Description", type: "textarea", required: true },
    ],
  },
  "coding-profiles": {
    model: "coding-profiles",
    title: "Coding Profiles",
    description: "Manage GitHub, LeetCode, GeeksforGeeks, Codolio, and other developer profiles.",
    primaryField: "platform",
    secondaryField: "username",
    fields: [
      { name: "platform", label: "Platform Name", type: "text", required: true },
      { name: "username", label: "Username / Handle", type: "text", required: true },
      { name: "profileUrl", label: "Profile URL", type: "url", required: true },
      { name: "badgeLabel", label: "Badge Label", type: "text", placeholder: "e.g. Verified" },
      { name: "statsSummary", label: "Stats Summary", type: "text", placeholder: "Optional custom note" },
    ],
  },
};
