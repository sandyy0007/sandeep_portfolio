import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse, verifySameOrigin } from "@/lib/auth";
import { ConflictError, updateContentJson } from "@/lib/github-storage";
import {
  generateItemId,
  isCmsModelKey,
  JSON_MODELS,
  listModelItems,
  makeUniqueSlug,
  mutateModelItems,
  syncCustomSectionNav,
} from "@/lib/json-cms";
import { revalidatePortfolio } from "@/lib/revalidate";
import { CustomSectionData } from "@/types/cms";

export async function GET(
  request: Request,
  context: { params: Promise<{ model: string }> }
) {
  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const { model } = await context.params;
  if (!isCmsModelKey(model)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  const url = new URL(request.url);
  const sectionId = url.searchParams.get("sectionId");
  const items = await listModelItems(model, sectionId);
  return NextResponse.json({ items });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ model: string }> }
) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const { model } = await context.params;
  if (!isCmsModelKey(model)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  const cfg = JSON_MODELS[model];
  const body = await request.json().catch(() => null);
  const parsed = cfg.schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Validation failed",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  try {
    const data = { ...(parsed.data as Record<string, unknown>) };

    if (model === "custom-entries") {
      const entryId = generateItemId("entry");
      let createdEntry: Record<string, unknown> | null = null;

      await updateContentJson<CustomSectionData[]>(
        "custom-sections.json",
        (sections) => {
          const secIdx = sections.findIndex((s) => s.id === data.sectionId);
          if (secIdx < 0) {
            throw new ConflictError("Target custom section no longer exists. Please reload.");
          }
          const entries = [...(sections[secIdx].entries || [])];
          createdEntry = {
            ...data,
            id: entryId,
            displayOrder:
              data.displayOrder !== undefined ? Number(data.displayOrder) : entries.length,
          };
          entries.push(createdEntry as never);
          const nextSections = [...sections];
          nextSections[secIdx] = { ...sections[secIdx], entries };
          return nextSections;
        },
        `cms: add entry "${String(data.title)}"`
      );

      revalidatePortfolio();
      return NextResponse.json({ item: createdEntry }, { status: 201 });
    }

    const id = generateItemId(model.slice(0, 4));
    const created = await mutateModelItems(
      model,
      (latestItems) => {
        const slug = cfg.hasSlug
          ? makeUniqueSlug(
              latestItems,
              (typeof data.slug === "string" && data.slug) ||
                String(data[cfg.titleField] || id)
            )
          : undefined;

        const nextItem: Record<string, unknown> = {
          ...data,
          id,
          ...(slug ? { slug } : {}),
          ...(model === "custom-sections" ? { entries: [] } : {}),
          displayOrder:
            data.displayOrder !== undefined
              ? Number(data.displayOrder)
              : latestItems.length,
        };

        return {
          items: [...latestItems, nextItem],
          result: nextItem,
        };
      },
      `cms: create ${cfg.label} "${String(data[cfg.titleField] ?? id)}"`
    );

    if (model === "custom-sections") {
      await syncCustomSectionNav(created, "upsert");
    }

    revalidatePortfolio();
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    if (err instanceof ConflictError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to commit to GitHub" },
      { status: 503 }
    );
  }
}
