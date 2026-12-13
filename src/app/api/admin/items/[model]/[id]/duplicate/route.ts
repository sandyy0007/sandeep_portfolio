import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse, verifySameOrigin } from "@/lib/auth";
import { ConflictError } from "@/lib/github-storage";
import {
  generateItemId,
  isCmsModelKey,
  JSON_MODELS,
  makeUniqueSlug,
  mutateModelItems,
} from "@/lib/json-cms";
import { revalidatePortfolio } from "@/lib/revalidate";

export async function POST(
  request: Request,
  context: { params: Promise<{ model: string; id: string }> }
) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const { model, id } = await context.params;
  if (!isCmsModelKey(model) || model === "custom-entries") {
    return NextResponse.json({ error: "Duplicate not supported" }, { status: 404 });
  }

  const cfg = JSON_MODELS[model];

  try {
    const duplicated = await mutateModelItems(
      model,
      (latestItems) => {
        const existing = latestItems.find((x) => x.id === id);
        if (!existing) {
          throw new ConflictError(`${cfg.label} was deleted concurrently. Please reload.`);
        }
        const newId = generateItemId(model.slice(0, 4));
        const slug = cfg.hasSlug
          ? makeUniqueSlug(latestItems, `${String(existing.slug || id)}-copy`)
          : undefined;

        const copy: Record<string, unknown> = {
          ...existing,
          id: newId,
          ...(slug ? { slug } : {}),
          [cfg.titleField]: `${String(existing[cfg.titleField] || "Item")} (Copy)`,
          publishStatus: "DRAFT",
          displayOrder: latestItems.length,
        };
        return { items: [...latestItems, copy], result: copy };
      },
      `cms: duplicate ${cfg.label} ${id}`
    );

    revalidatePortfolio();
    return NextResponse.json({ item: duplicated }, { status: 201 });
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
