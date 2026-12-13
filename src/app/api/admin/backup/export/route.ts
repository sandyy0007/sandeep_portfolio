import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/auth";
import { readContentJsonFresh } from "@/lib/github-storage";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const [
    profile,
    hero,
    navigation,
    skills,
    projects,
    experience,
    education,
    certifications,
    achievements,
    research,
    customSections,
  ] = await Promise.all([
    readContentJsonFresh("profile.json"),
    readContentJsonFresh("hero.json"),
    readContentJsonFresh("navigation.json"),
    readContentJsonFresh("skills.json"),
    readContentJsonFresh("projects.json"),
    readContentJsonFresh("experience.json"),
    readContentJsonFresh("education.json"),
    readContentJsonFresh("certifications.json"),
    readContentJsonFresh("achievements.json"),
    readContentJsonFresh("research.json"),
    readContentJsonFresh("custom-sections.json"),
  ]);

  const payload = {
    version: 2,
    storage: "github-json",
    exportedAt: new Date().toISOString(),
    data: {
      profile,
      hero,
      navigation,
      skills,
      projects,
      experience,
      education,
      certifications,
      achievements,
      research,
      customSections,
    },
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="portfolio-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}
