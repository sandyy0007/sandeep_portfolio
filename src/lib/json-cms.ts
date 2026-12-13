import crypto from "crypto";
import { z } from "zod";
import {
  readContentJsonFresh,
  updateContentJson,
  writeContentJson,
} from "@/lib/github-storage";
import {
  achievementSchema,
  certificationSchema,
  codingProfileSchema,
  customSectionEntrySchema,
  customSectionSchema,
  educationSchema,
  experienceSchema,
  projectSchema,
  researchPaperSchema,
  skillCategorySchema,
  slugify,
  timelineEventSchema,
} from "@/lib/validation";
import { CustomSectionData, SectionSettingData } from "@/types/cms";

export type CmsModelKey =
  | "skills"
  | "projects"
  | "experiences"
  | "education"
  | "certifications"
  | "achievements"
  | "research"
  | "timeline"
  | "coding-profiles"
  | "custom-sections"
  | "custom-entries";

export interface NavigationFile {
  sections: SectionSettingData[];
  timeline: Record<string, unknown>[];
  codingProfiles: Record<string, unknown>[];
}

interface ModelDef {
  label: string;
  filename: string;
  schema: z.ZodTypeAny;
  titleField: string;
  hasSlug: boolean;
}

export const JSON_MODELS: Record<CmsModelKey, ModelDef> = {
  skills: {
    label: "Skill Category",
    filename: "skills.json",
    schema: skillCategorySchema,
    titleField: "category",
    hasSlug: true,
  },
  projects: {
    label: "Project",
    filename: "projects.json",
    schema: projectSchema,
    titleField: "title",
    hasSlug: true,
  },
  experiences: {
    label: "Experience",
    filename: "experience.json",
    schema: experienceSchema,
    titleField: "organization",
    hasSlug: true,
  },
  education: {
    label: "Education",
    filename: "education.json",
    schema: educationSchema,
    titleField: "degree",
    hasSlug: true,
  },
  certifications: {
    label: "Certification",
    filename: "certifications.json",
    schema: certificationSchema,
    titleField: "title",
    hasSlug: true,
  },
  achievements: {
    label: "Achievement",
    filename: "achievements.json",
    schema: achievementSchema,
    titleField: "title",
    hasSlug: true,
  },
  research: {
    label: "Research Paper",
    filename: "research.json",
    schema: researchPaperSchema,
    titleField: "title",
    hasSlug: true,
  },
  timeline: {
    label: "Timeline Event",
    filename: "navigation.json",
    schema: timelineEventSchema,
    titleField: "title",
    hasSlug: true,
  },
  "coding-profiles": {
    label: "Coding Profile",
    filename: "navigation.json",
    schema: codingProfileSchema,
    titleField: "platform",
    hasSlug: true,
  },
  "custom-sections": {
    label: "Custom Section",
    filename: "custom-sections.json",
    schema: customSectionSchema,
    titleField: "title",
    hasSlug: true,
  },
  "custom-entries": {
    label: "Custom Section Entry",
    filename: "custom-sections.json",
    schema: customSectionEntrySchema,
    titleField: "title",
    hasSlug: false,
  },
};

export function isCmsModelKey(value: string): value is CmsModelKey {
  return value in JSON_MODELS;
}

export function generateItemId(prefix = "item"): string {
  return `${prefix}-${Date.now().toString(36)}-${crypto
    .randomBytes(3)
    .toString("hex")}`;
}

export function makeUniqueSlug(
  items: Record<string, unknown>[],
  desired: string,
  excludeId?: string
): string {
  const base = slugify(desired);
  let candidate = base;
  let counter = 1;
  while (
    items.some(
      (item) => item.slug === candidate && (!excludeId || item.id !== excludeId)
    )
  ) {
    counter += 1;
    candidate = `${base}-${counter}`;
  }
  return candidate;
}

export async function listModelItems(
  model: CmsModelKey,
  sectionId?: string | null
): Promise<Record<string, unknown>[]> {
  if (model === "timeline" || model === "coding-profiles") {
    const nav = await readContentJsonFresh<NavigationFile>("navigation.json");
    const arr = model === "timeline" ? nav.timeline || [] : nav.codingProfiles || [];
    return [...arr].sort(
      (a, b) => Number(a.displayOrder ?? 0) - Number(b.displayOrder ?? 0)
    );
  }

  if (model === "custom-entries") {
    const sections = await readContentJsonFresh<CustomSectionData[]>(
      "custom-sections.json"
    );
    const allEntries = sectionId
      ? sections.find((s) => s.id === sectionId)?.entries || []
      : sections.flatMap((s) => s.entries || []);
    return [...allEntries].sort(
      (a, b) => Number(a.displayOrder ?? 0) - Number(b.displayOrder ?? 0)
    ) as unknown as Record<string, unknown>[];
  }

  const def = JSON_MODELS[model];
  const items = await readContentJsonFresh<Record<string, unknown>[]>(def.filename);
  return [...items].sort(
    (a, b) => Number(a.displayOrder ?? 0) - Number(b.displayOrder ?? 0)
  );
}

export async function saveModelItems(
  model: CmsModelKey,
  items: Record<string, unknown>[],
  commitMessage: string
) {
  if (model === "timeline" || model === "coding-profiles") {
    const nav = await readContentJsonFresh<NavigationFile>("navigation.json");
    const updated: NavigationFile =
      model === "timeline"
        ? { ...nav, timeline: items }
        : { ...nav, codingProfiles: items };
    return writeContentJson("navigation.json", updated, commitMessage);
  }

  const def = JSON_MODELS[model];
  return writeContentJson(def.filename, items, commitMessage);
}

export async function mutateModelItems<TResult = Record<string, unknown>>(
  model: CmsModelKey,
  mutator: (latestItems: Record<string, unknown>[]) => {
    items: Record<string, unknown>[];
    result: TResult;
  },
  commitMessage: string
): Promise<TResult> {
  if (model === "timeline" || model === "coding-profiles") {
    let captured!: TResult;
    await updateContentJson<NavigationFile>(
      "navigation.json",
      (nav) => {
        const current =
          model === "timeline" ? nav.timeline || [] : nav.codingProfiles || [];
        const { items, result } = mutator(current);
        captured = result;
        return model === "timeline"
          ? { ...nav, timeline: items }
          : { ...nav, codingProfiles: items };
      },
      commitMessage
    );
    return captured;
  }

  const def = JSON_MODELS[model];
  let captured!: TResult;
  await updateContentJson<Record<string, unknown>[]>(
    def.filename,
    (current) => {
      const { items, result } = mutator(current);
      captured = result;
      return items;
    },
    commitMessage,
    {
      validate: (merged) => {
        if (!Array.isArray(merged)) {
          throw new Error(`Invalid merged array for ${def.filename}`);
        }
      },
    }
  );
  return captured;
}

export async function syncCustomSectionNav(
  section: Record<string, unknown>,
  action: "upsert" | "delete",
  oldSlug?: string
) {
  const slug = String(section.slug || "");
  await updateContentJson<NavigationFile>(
    "navigation.json",
    (nav) => {
      const key = `custom:${slug}`;
      let sections = [...(nav.sections || [])];

      if (action === "delete") {
        sections = sections.filter((s) => s.key !== key);
      } else {
        const prevKey = oldSlug ? `custom:${oldSlug}` : key;
        const idx = sections.findIndex((s) => s.key === prevKey);
        const entry: SectionSettingData = {
          id: idx >= 0 ? sections[idx].id : `custom-${slug}`,
          key,
          label: String(section.title || "Custom Section"),
          navLabel:
            idx >= 0
              ? sections[idx].navLabel
              : String(section.title || "Custom").slice(0, 24),
          href: `#custom-${slug}`,
          isVisible: section.publishStatus === "PUBLISHED",
          showInNav: idx >= 0 ? sections[idx].showInNav : false,
          displayOrder: idx >= 0 ? sections[idx].displayOrder : sections.length,
          isCustom: true,
        };
        if (idx >= 0) {
          sections[idx] = entry;
        } else {
          sections.push(entry);
        }
      }

      return { ...nav, sections };
    },
    `cms: sync navigation for custom section ${slug}`
  );
}
