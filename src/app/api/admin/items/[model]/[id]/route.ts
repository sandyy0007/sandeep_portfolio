import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse, verifySameOrigin } from "@/lib/auth";
import { ConflictError, updateContentJson } from "@/lib/github-storage";
import {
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
  _request: Request,
  context: { params: Promise<{ model: string; id: string }> }
) {
  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const { model, id } = await context.params;
  if (!isCmsModelKey(model)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  const items = await listModelItems(model);
  const item = items.find((x) => x.id === id);
  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ item });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ model: string; id: string }> }
) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const { model, id } = await context.params;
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
      let updatedEntry: Record<string, unknown> | null = null;
      await updateContentJson<CustomSectionData[]>(
        "custom-sections.json",
        (sections) => {
          updatedEntry = null;
          const nextSections = sections.map((sec) => {
            const idx = (sec.entries || []).findIndex((e) => e.id === id);
            if (idx < 0) return sec;
            const entries = [...sec.entries];
            updatedEntry = { ...entries[idx], ...data, id };
            entries[idx] = updatedEntry as never;
            return { ...sec, entries };
          });
          if (!updatedEntry) {
            throw new ConflictError("Entry no longer exists. Please reload.");
          }
          return nextSections;
        },
        `cms: update custom section entry "${String(data.title || id)}"`
      );

      revalidatePortfolio();
      return NextResponse.json({ item: updatedEntry });
    }

    let oldSlug: string | undefined;
    const updated = await mutateModelItems(
      model,
      (latestItems) => {
        const idx = latestItems.findIndex((x) => x.id === id);
        if (idx < 0) {
          throw new ConflictError(`${cfg.label} was deleted concurrently. Please reload.`);
        }
        const existing = latestItems[idx];
        oldSlug = typeof existing.slug === "string" ? existing.slug : undefined;
        const slug = cfg.hasSlug
          ? makeUniqueSlug(
              latestItems,
              (typeof data.slug === "string" && data.slug) ||
                String(existing.slug || data[cfg.titleField] || id),
              id
            )
          : undefined;

        const nextItem: Record<string, unknown> = {
          ...existing,
          ...data,
          id,
          ...(slug ? { slug } : {}),
        };
        const nextItems = [...latestItems];
        nextItems[idx] = nextItem;
        return { items: nextItems, result: nextItem };
      },
      `cms: update ${cfg.label} "${String(data[cfg.titleField] ?? id)}"`
    );

    if (model === "custom-sections") {
      await syncCustomSectionNav(updated, "upsert", oldSlug);
    }

    revalidatePortfolio();
    return NextResponse.json({ item: updated });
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

export async function DELETE(
  request: Request,
  context: { params: Promise<{ model: string; id: string }> }
) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const { model, id } = await context.params;
  if (!isCmsModelKey(model)) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  const cfg = JSON_MODELS[model];

  try {
    if (model === "custom-entries") {
      await updateContentJson<CustomSectionData[]>(
        "custom-sections.json",
        (sections) => {
          let found = false;
          const nextSections = sections.map((sec) => {
            const filtered = (sec.entries || []).filter((e) => e.id !== id);
            if (filtered.length !== (sec.entries || []).length) found = true;
            return { ...sec, entries: filtered };
          });
          if (!found) {
            throw new ConflictError("Entry already deleted. Please reload.");
          }
          return nextSections;
        },
        `cms: delete custom section entry ${id}`
      );
      revalidatePortfolio();
      return NextResponse.json({ ok: true });
    }

    const deleted = await mutateModelItems(
      model,
      (latestItems) => {
        const existing = latestItems.find((x) => x.id === id);
        if (!existing) {
          throw new ConflictError(`${cfg.label} was already deleted. Please reload.`);
        }
        const remaining = latestItems
          .filter((x) => x.id !== id)
          .map((x, idx) => ({ ...x, displayOrder: idx }));
        return { items: remaining, result: existing };
      },
      `cms: delete ${cfg.label} ${id}`
    );

    if (model === "custom-sections") {
      await syncCustomSectionNav(deleted, "delete");
    }

    revalidatePortfolio();
    return NextResponse.json({ ok: true });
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
