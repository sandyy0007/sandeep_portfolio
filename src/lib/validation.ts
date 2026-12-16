import { z } from "zod";

export function isSafeHttpOrRelativeUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  );
}

const safeOptionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeHttpOrRelativeUrl, "URL must start with https://, http://, or /")
  .optional()
  .nullable();

export const publishStatusSchema = z.enum(["DRAFT", "PUBLISHED"]);

export const customFieldTypeSchema = z.enum([
  "text",
  "long_text",
  "number",
  "date",
  "url",
  "boolean",
  "select",
  "multi_select",
  "image",
  "file",
]);

export const customFieldSchema = z.object({
  id: z.string().min(1).max(100),
  label: z.string().trim().min(1, "Field label is required").max(120),
  type: customFieldTypeSchema,
  value: z.union([z.string(), z.number(), z.boolean(), z.array(z.string())]),
  options: z.array(z.string().trim().min(1)).optional(),
  showPublic: z.boolean().optional().default(true),
});

export const customFieldDefSchema = z.object({
  id: z.string().min(1).max(100),
  key: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(120),
  type: customFieldTypeSchema,
  required: z.boolean().optional().default(false),
  options: z.array(z.string().trim().min(1)).optional(),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Username or email is required").max(200),
  password: z.string().min(1, "Password is required").max(200),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(12, "New password must be at least 12 characters").max(200),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirmation do not match",
    path: ["confirmPassword"],
  });

export const heroSlideshowImageSchema = z.object({
  id: z.string().min(1).max(100),
  url: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(isSafeHttpOrRelativeUrl, "URL must start with https://, http://, or /"),
  filename: z.string().trim().min(1).max(200),
  enabled: z.boolean().default(true),
  order: z.number().int().min(0),
});

export const siteProfileSchema = z.object({
  name: z.string().trim().min(1).max(120),
  role: z.string().trim().min(1).max(200),
  tagline: z.string().trim().min(1).max(600),
  location: z.string().trim().min(1).max(200),
  availability: z.string().trim().min(1).max(300),
  email: z.string().trim().email().max(200),
  altEmail: z.string().trim().email().max(200).optional().nullable().or(z.literal("")),
  profileImage: z.string().trim().min(1).max(500),
  resumePdfPath: z.string().trim().min(1).max(500),
  aboutSummary: z.string().trim().min(1).max(3000),
  aboutPhilosophy: z.string().trim().min(1).max(3000),
  aboutProblemSolving: z.string().trim().min(1).max(3000),
  aboutGoals: z.string().trim().min(1).max(3000),
  heroDesignations: z.array(z.string().trim().min(1).max(120)),
  heroSlideshowImages: z.array(heroSlideshowImageSchema).optional().default([]),
  domains: z.array(z.string().trim().min(1).max(120)),
  socialLinks: z.array(
    z.object({
      name: z.string().trim().min(1).max(80),
      handle: z.string().trim().min(1).max(120),
      url: z.string().trim().url().max(500),
      verified: z.boolean().default(true),
    })
  ),
  engineeringCapabilities: z.array(
    z.object({
      title: z.string().trim().min(1).max(200),
      details: z.array(z.string().trim().min(1).max(500)),
    })
  ),
  customFields: z.array(customFieldSchema).default([]),
});

export const sectionSettingsUpdateSchema = z.object({
  sections: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().trim().min(1).max(120),
      navLabel: z.string().trim().max(60).optional().nullable(),
      isVisible: z.boolean(),
      showInNav: z.boolean(),
      displayOrder: z.number().int().min(0),
    })
  ),
});

export const skillCategorySchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  category: z.string().trim().min(1).max(160),
  summary: z.string().trim().min(1).max(400),
  items: z.array(
    z.object({
      name: z.string().trim().min(1).max(120),
      level: z.string().trim().max(80).optional(),
    })
  ),
  customFields: z.array(customFieldSchema).default([]),
  displayOrder: z.number().int().min(0).optional(),
  publishStatus: publishStatusSchema.default("PUBLISHED"),
});

export const projectSchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  title: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().min(1).max(300),
  category: z.string().trim().min(1).max(100),
  featured: z.boolean().default(false),
  overview: z.string().trim().min(1).max(4000),
  problemStatement: z.string().trim().min(1).max(4000),
  proposedSolution: z.string().trim().min(1).max(4000),
  architecture: z.array(z.string().trim().min(1).max(1000)).default([]),
  techStack: z.array(z.string().trim().min(1).max(100)).default([]),
  keyFeatures: z.array(z.string().trim().min(1).max(1000)).default([]),
  myContribution: z.string().trim().min(1).max(2000),
  teamType: z.string().trim().min(1).max(100),
  challenges: z.string().trim().min(1).max(2000),
  statusLabel: z.string().trim().min(1).max(100),
  githubUrl: safeOptionalUrl,
  liveUrl: safeOptionalUrl,
  imageUrl: safeOptionalUrl,
  startDate: z.string().trim().max(60).optional().nullable(),
  endDate: z.string().trim().max(60).optional().nullable(),
  highlights: z.array(z.string().trim().min(1).max(200)).default([]),
  customFields: z.array(customFieldSchema).default([]),
  displayOrder: z.number().int().min(0).optional(),
  publishStatus: publishStatusSchema.default("PUBLISHED"),
});

export const experienceSchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  organization: z.string().trim().min(1).max(200),
  role: z.string().trim().min(1).max(200),
  employmentType: z.string().trim().max(100).optional().nullable(),
  domain: z.string().trim().min(1).max(200),
  duration: z.string().trim().min(1).max(120),
  startDate: z.string().trim().max(60).optional().nullable(),
  endDate: z.string().trim().max(60).optional().nullable(),
  isCurrent: z.boolean().default(false),
  location: z.string().trim().min(1).max(200),
  description: z.string().trim().max(3000).optional().nullable(),
  responsibilities: z.array(z.string().trim().min(1).max(1000)).default([]),
  technologies: z.array(z.string().trim().min(1).max(100)).default([]),
  achievements: z.array(z.string().trim().min(1).max(1000)).default([]),
  evidencePath: safeOptionalUrl,
  verificationUrl: safeOptionalUrl,
  credentialId: z.string().trim().max(200).optional().nullable(),
  verificationStatus: z.string().trim().min(1).max(60).default("verified"),
  customFields: z.array(customFieldSchema).default([]),
  displayOrder: z.number().int().min(0).optional(),
  publishStatus: publishStatusSchema.default("PUBLISHED"),
});

export const educationSchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  institution: z.string().trim().min(1).max(250),
  affiliation: z.string().trim().max(250).optional().nullable(),
  degree: z.string().trim().min(1).max(250),
  duration: z.string().trim().min(1).max(120),
  scoreLabel: z.string().trim().min(1).max(80),
  scoreValue: z.string().trim().min(1).max(80),
  highlights: z.array(z.string().trim().min(1).max(500)).default([]),
  customFields: z.array(customFieldSchema).default([]),
  displayOrder: z.number().int().min(0).optional(),
  publishStatus: publishStatusSchema.default("PUBLISHED"),
});

export const certificationSchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  title: z.string().trim().min(1).max(250),
  issuer: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(100),
  date: z.string().trim().min(1).max(100),
  scoreOrDetail: z.string().trim().max(400).optional().nullable(),
  documentPath: safeOptionalUrl,
  fileType: z.string().trim().max(40).optional().nullable(),
  verificationUrl: safeOptionalUrl,
  credentialId: z.string().trim().max(200).optional().nullable(),
  verificationStatus: z.string().trim().min(1).max(60).default("verified"),
  customFields: z.array(customFieldSchema).default([]),
  displayOrder: z.number().int().min(0).optional(),
  publishStatus: publishStatusSchema.default("PUBLISHED"),
});

export const achievementSchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  title: z.string().trim().min(1).max(250),
  category: z.string().trim().min(1).max(120),
  date: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(2000),
  evidencePath: safeOptionalUrl,
  verificationUrl: safeOptionalUrl,
  verificationStatus: z.string().trim().min(1).max(60).default("verified"),
  customFields: z.array(customFieldSchema).default([]),
  displayOrder: z.number().int().min(0).optional(),
  publishStatus: publishStatusSchema.default("PUBLISHED"),
});

export const researchPaperSchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  title: z.string().trim().min(1).max(400),
  authors: z.array(z.string().trim().min(1).max(160)).default([]),
  researchArea: z.string().trim().min(1).max(300),
  abstract: z.string().trim().min(1).max(5000),
  technicalContribution: z.string().trim().min(1).max(4000),
  statusLabel: z.string().trim().min(1).max(120),
  conferenceInfo: z.string().trim().max(400).optional().nullable(),
  pdfPath: safeOptionalUrl,
  verificationStatus: z.string().trim().min(1).max(60).default("verified"),
  customFields: z.array(customFieldSchema).default([]),
  displayOrder: z.number().int().min(0).optional(),
  publishStatus: publishStatusSchema.default("PUBLISHED"),
});

export const timelineEventSchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  date: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(250),
  subtitle: z.string().trim().min(1).max(250),
  type: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(2000),
  customFields: z.array(customFieldSchema).default([]),
  displayOrder: z.number().int().min(0).optional(),
  publishStatus: publishStatusSchema.default("PUBLISHED"),
});

export const codingProfileSchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  platform: z.string().trim().min(1).max(120),
  username: z.string().trim().min(1).max(120),
  profileUrl: z.string().trim().url().max(500),
  badgeLabel: z.string().trim().max(100).optional().nullable(),
  statsSummary: z.string().trim().max(400).optional().nullable(),
  customFields: z.array(customFieldSchema).default([]),
  displayOrder: z.number().int().min(0).optional(),
  publishStatus: publishStatusSchema.default("PUBLISHED"),
});

export const customSectionSchema = z.object({
  slug: z.string().trim().min(1).max(120).optional(),
  title: z.string().trim().min(1).max(160),
  eyebrow: z.string().trim().max(100).optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
  layout: z.enum(["cards", "list", "grid"]).default("cards"),
  fieldDefinitions: z.array(customFieldDefSchema).default([]),
  publishStatus: publishStatusSchema.default("DRAFT"),
  displayOrder: z.number().int().min(0).optional(),
});

export const customSectionEntrySchema = z.object({
  sectionId: z.string().min(1),
  title: z.string().trim().min(1).max(250),
  subtitle: z.string().trim().max(250).optional().nullable(),
  description: z.string().trim().max(3000).optional().nullable(),
  values: z
    .record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])
    )
    .default({}),
  customFields: z.array(customFieldSchema).default([]),
  displayOrder: z.number().int().min(0).optional(),
  publishStatus: publishStatusSchema.default("PUBLISHED"),
});

export const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
  return base || `item-${Date.now()}`;
}
