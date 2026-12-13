export type VerificationStatus =
  | "verified"
  | "self-reported"
  | "in-progress"
  | "pending-evidence";

export interface ProjectCaseStudy {
  id: string;
  title: string;
  subtitle: string;
  category: "Full-Stack" | "Mobile" | "AI/ML" | "Systems & Web";
  featured: boolean;
  overview: string;
  problemStatement: string;
  proposedSolution: string;
  architecture: string[];
  techStack: string[];
  keyFeatures: string[];
  myContribution: string;
  teamType: "Individual" | "Team (3 Members)" | "Internship Team";
  challenges: string;
  status: "Production Ready (~80%)" | "Completed" | "Active Development" | "Demo Complete";
  githubUrl: string;
  liveUrl?: string;
  highlights: string[];
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  domain: string;
  duration: string;
  location: string;
  responsibilities: string[];
  technologies: string[];
  achievements: string[];
  evidencePath?: string;
  verificationUrl?: string;
  credentialId?: string;
  verificationStatus: VerificationStatus;
}

export interface EducationItem {
  id: string;
  institution: string;
  affiliation?: string;
  degree: string;
  duration: string;
  scoreLabel: string;
  scoreValue: string;
  highlights: string[];
}

export interface EvidenceItem {
  id: string;
  title: string;
  issuer: string;
  category: "NPTEL" | "Oracle" | "Internship" | "AI & Cloud" | "Achievement" | "Research" | "NSS & Events";
  date: string;
  scoreOrDetail?: string;
  documentPath?: string;
  fileType?: "pdf" | "image";
  verificationUrl?: string;
  credentialId?: string;
  verificationStatus: VerificationStatus;
}

export interface ResearchPaper {
  id: string;
  title: string;
  authors: string[];
  researchArea: string;
  abstract: string;
  technicalContribution: string;
  status: "Manuscript Ready" | "Submitted / Under Review" | "Accepted" | "Published";
  conferenceInfo?: string;
  pdfPath?: string;
  verificationStatus: VerificationStatus;
}

export interface AchievementItem {
  id: string;
  title: string;
  category: "Academic & NPTEL" | "Competitive Programming" | "Hackathons & Events" | "Leadership & Sports";
  date: string;
  description: string;
  evidencePath?: string;
  verificationUrl?: string;
  verificationStatus: VerificationStatus;
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  type: "education" | "internship" | "research" | "achievement" | "project";
  description: string;
}

export interface GitHubStats {
  username: string;
  publicRepos: number;
  followers: number;
  totalStars: number;
  topLanguages: { name: string; count: number }[];
  lastUpdated: string;
  isLive: boolean;
}

export interface LeetCodeStats {
  username: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  ranking: number;
  lastUpdated: string;
  isLive: boolean;
}
