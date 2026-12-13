import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/auth";
import { isGitHubConfigured, listGitHubMedia, readContentJsonFresh } from "@/lib/github-storage";
import { NavigationFile } from "@/lib/json-cms";
import { CustomSectionData } from "@/types/cms";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const [
    projects,
    experiences,
    certifications,
    achievements,
    research,
    education,
    skills,
    customSections,
    navigation,
    media,
  ] = await Promise.all([
    readContentJsonFresh<Record<string, unknown>[]>("projects.json"),
    readContentJsonFresh<Record<string, unknown>[]>("experience.json"),
    readContentJsonFresh<Record<string, unknown>[]>("certifications.json"),
    readContentJsonFresh<Record<string, unknown>[]>("achievements.json"),
    readContentJsonFresh<Record<string, unknown>[]>("research.json"),
    readContentJsonFresh<Record<string, unknown>[]>("education.json"),
    readContentJsonFresh<Record<string, unknown>[]>("skills.json"),
    readContentJsonFresh<CustomSectionData[]>("custom-sections.json"),
    readContentJsonFresh<NavigationFile>("navigation.json"),
    listGitHubMedia().catch(() => []),
  ]);

  const countPub = (arr: Record<string, unknown>[]) =>
    arr.filter((x) => x.publishStatus === "PUBLISHED").length;

  const projectsPub = countPub(projects);
  const expPub = countPub(experiences);
  const certPub = countPub(certifications);
  const achPub = countPub(achievements);
  const resPub = countPub(research);

  const totalPublished = projectsPub + expPub + certPub + achPub + resPub;
  const totalTracked =
    projects.length +
    experiences.length +
    certifications.length +
    achievements.length +
    research.length;

  return NextResponse.json({
    counts: {
      projects: { total: projects.length, published: projectsPub },
      experiences: { total: experiences.length, published: expPub },
      certifications: { total: certifications.length, published: certPub },
      achievements: { total: achievements.length, published: achPub },
      research: { total: research.length, published: resPub },
      education: education.length,
      skills: skills.length,
      timeline: navigation.timeline?.length || 0,
      customSections: customSections.length,
      media: media.length,
      published: totalPublished,
      drafts: Math.max(0, totalTracked - totalPublished),
    },
    githubConfigured: isGitHubConfigured(),
    recentLogs: [],
  });
}
