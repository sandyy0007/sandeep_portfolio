import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse, verifySameOrigin } from "@/lib/auth";
import { ConflictError, updateContentJson } from "@/lib/github-storage";
import { isCmsModelKey, JSON_MODELS, mutateModelItems } from "@/lib/json-cms";
import { revalidatePortfolio } from "@/lib/revalidate";
import { reorderSchema } from "@/lib/validation";
import { CustomSectionData } from "@/types/cms";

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

  const body = await request.json().catch(() => null);
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid orderedIds" }, { status: 400 });
  }

  const orderMap = new Map(parsed.data.orderedIds.map((id, i) => [id, i]));

  try {
    if (model === "custom-entries") {
      await updateContentJson<CustomSectionData[]>(
        "custom-sections.json",
        (sections) =>
          sections.map((sec) => {
            const hasMatch = (sec.entries || []).some((e) => orderMap.has(e.id));
            if (!hasMatch) return sec;
            const reordered = [...sec.entries]
              .map((e) => ({
                ...e,
                displayOrder: orderMap.get(e.id) ?? e.displayOrder,
              }))
              .sort((a, b) => a.displayOrder - b.displayOrder);
            return { ...sec, entries: reordered };
          }),
        "cms: reorder custom section entries"
      );
      revalidatePortfolio();
      return NextResponse.json({ ok: true });
    }

    const cfg = JSON_MODELS[model];
    await mutateModelItems(
      model,
      (latestItems) => {
        const reordered = latestItems
          .map((item) => ({
            ...item,
            displayOrder:
              orderMap.get(String(item.id)) ??
              Number(item.displayOrder ?? latestItems.length),
          }))
          .sort((a, b) => Number(a.displayOrder) - Number(b.displayOrder));
        return { items: reordered, result: null };
      },
      `cms: reorder ${cfg.label} items`
    );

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
