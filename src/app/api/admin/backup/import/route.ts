import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, unauthorizedResponse, verifySameOrigin } from "@/lib/auth";
import { writeContentJson } from "@/lib/github-storage";
import { revalidatePortfolio } from "@/lib/revalidate";

const backupSchema = z.object({
  version: z.number().int().min(1),
  data: z.object({
    profile: z.record(z.string(), z.unknown()).optional(),
    hero: z.record(z.string(), z.unknown()).optional(),
    navigation: z.record(z.string(), z.unknown()).optional(),
    skills: z.array(z.record(z.string(), z.unknown())).optional(),
    projects: z.array(z.record(z.string(), z.unknown())).optional(),
    experience: z.array(z.record(z.string(), z.unknown())).optional(),
    education: z.array(z.record(z.string(), z.unknown())).optional(),
    certifications: z.array(z.record(z.string(), z.unknown())).optional(),
    achievements: z.array(z.record(z.string(), z.unknown())).optional(),
    research: z.array(z.record(z.string(), z.unknown())).optional(),
    customSections: z.array(z.record(z.string(), z.unknown())).optional(),
  }),
});

export async function POST(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const body = await request.json().catch(() => null);
  const parsed = backupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid backup JSON format" },
      { status: 400 }
    );
  }

  const d = parsed.data.data;
  const writes: Array<[string, unknown]> = [];
  if (d.profile) writes.push(["profile.json", d.profile]);
  if (d.hero) writes.push(["hero.json", d.hero]);
  if (d.navigation) writes.push(["navigation.json", d.navigation]);
  if (d.skills) writes.push(["skills.json", d.skills]);
  if (d.projects) writes.push(["projects.json", d.projects]);
  if (d.experience) writes.push(["experience.json", d.experience]);
  if (d.education) writes.push(["education.json", d.education]);
  if (d.certifications) writes.push(["certifications.json", d.certifications]);
  if (d.achievements) writes.push(["achievements.json", d.achievements]);
  if (d.research) writes.push(["research.json", d.research]);
  if (d.customSections) writes.push(["custom-sections.json", d.customSections]);

  try {
    for (const [filename, content] of writes) {
      await writeContentJson(filename, content, `cms: import backup (${filename})`);
    }
    revalidatePortfolio();
    return NextResponse.json({ ok: true, message: "Backup imported and committed to GitHub." });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Import commit failed" },
      { status: 503 }
    );
  }
}
