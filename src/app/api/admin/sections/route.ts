import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse, verifySameOrigin } from "@/lib/auth";
import { ConflictError, readContentJsonFresh, updateContentJson } from "@/lib/github-storage";
import { NavigationFile } from "@/lib/json-cms";
import { revalidatePortfolio } from "@/lib/revalidate";
import { sectionSettingsUpdateSchema } from "@/lib/validation";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const nav = await readContentJsonFresh<NavigationFile>("navigation.json");
  return NextResponse.json({ sections: nav.sections || [] });
}

export async function PUT(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const body = await request.json().catch(() => null);
  const parsed = sectionSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid section settings" },
      { status: 400 }
    );
  }

  try {
    let savedSections: NavigationFile["sections"] = [];

    await updateContentJson<NavigationFile>(
      "navigation.json",
      (nav) => {
        const existingMap = new Map((nav.sections || []).map((s) => [s.id, s]));
        const incomingMap = new Map(parsed.data.sections.map((s) => [s.id, s]));

        // Preserve any concurrently added custom sections not in the client's snapshot
        const updated = parsed.data.sections.map((s) => {
          const prev = existingMap.get(s.id);
          return {
            id: s.id,
            key: prev?.key || s.id,
            label: s.label,
            navLabel: s.navLabel || null,
            href: prev?.href || `#${s.id}`,
            isVisible: s.isVisible,
            showInNav: s.showInNav,
            displayOrder: s.displayOrder,
            isCustom: prev?.isCustom ?? false,
          };
        });

        for (const prev of nav.sections || []) {
          if (!incomingMap.has(prev.id)) {
            updated.push({
              ...prev,
              navLabel: prev.navLabel ?? null,
              displayOrder: updated.length,
            });
          }
        }

        savedSections = updated;
        return { ...nav, sections: updated };
      },
      "cms: update navigation and section order"
    );

    revalidatePortfolio();
    return NextResponse.json({ sections: savedSections });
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
