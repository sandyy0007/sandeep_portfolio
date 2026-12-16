export type CustomFieldType =
  | "text"
  | "long_text"
  | "number"
  | "date"
  | "url"
  | "boolean"
  | "select"
  | "multi_select"
  | "image"
  | "file";

export interface CustomFieldItem {
  id: string;
  label: string;
  type: CustomFieldType;
  value: string | number | boolean | string[];
  options?: string[];
  showPublic?: boolean;
}

export interface CustomSectionFieldDef {
  id: string;
  key: string;
  label: string;
  type: CustomFieldType;
  required?: boolean;
  options?: string[];
}

export type PublishStatusType = "DRAFT" | "PUBLISHED";

export interface SocialLinkItem {
  name: string;
  handle: string;
  url: string;
  verified: boolean;
}

export interface EngineeringCapabilityItem {
  title: string;
  details: string[];
}

export interface HeroSlideshowImage {
  id: string;
  url: string;
  filename: string;
  enabled: boolean;
  order: number;
}

export interface SiteProfileData {
  name: string;
  role: string;
  tagline: string;
  location: string;
  availability: string;
  email: string;
  altEmail?: string | null;
  profileImage: string;
  resumePdfPath: string;
  aboutSummary: string;
  aboutPhilosophy: string;
  aboutProblemSolving: string;
  aboutGoals: string;
  heroDesignations: string[];
  heroSlideshowImages?: HeroSlideshowImage[];
  domains: string[];
  socialLinks: SocialLinkItem[];
  engineeringCapabilities: EngineeringCapabilityItem[];
  customFields: CustomFieldItem[];
}

export interface SectionSettingData {
  id: string;
  key: string;
  label: string;
  navLabel?: string | null;
  href: string;
  isVisible: boolean;
  showInNav: boolean;
  displayOrder: number;
  isCustom: boolean;
}

export interface CustomSectionData {
  id: string;
  slug: string;
  title: string;
  eyebrow?: string | null;
  description?: string | null;
  layout: "cards" | "list" | "grid";
  fieldDefinitions: CustomSectionFieldDef[];
  publishStatus: PublishStatusType;
  displayOrder: number;
  entries: CustomSectionEntryData[];
}

export interface CustomSectionEntryData {
  id: string;
  sectionId: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  values: Record<string, string | number | boolean | string[]>;
  customFields: CustomFieldItem[];
  displayOrder: number;
  publishStatus: PublishStatusType;
}
