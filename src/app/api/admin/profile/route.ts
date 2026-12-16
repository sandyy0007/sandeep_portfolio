import { NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse, verifySameOrigin } from "@/lib/auth";
import {
  ConflictError,
  readContentJsonFresh,
  updateContentJson,
} from "@/lib/github-storage";
import { revalidatePortfolio } from "@/lib/revalidate";
import { siteProfileSchema } from "@/lib/validation";
import { HeroSlideshowImage, SiteProfileData } from "@/types/cms";

interface HeroJson {
  name: string;
  profileImage: string;
  designations: string[];
  slideshowImages?: HeroSlideshowImage[];
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const [profileJson, heroJson] = await Promise.all([
    readContentJsonFresh<Omit<SiteProfileData, "heroDesignations">>("profile.json"),
    readContentJsonFresh<HeroJson>("hero.json"),
  ]);

  return NextResponse.json({
    profile: {
      ...profileJson,
      heroDesignations: heroJson.designations || [],
      heroSlideshowImages: heroJson.slideshowImages || [],
    },
  });
}

export async function PUT(request: Request) {
  if (!(await verifySameOrigin(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await requireAdmin();
  if (!session) return unauthorizedResponse();

  const body = await request.json().catch(() => null);
  const parsed = siteProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const { heroDesignations, heroSlideshowImages, ...profileRest } = parsed.data;
  const cleanProfile = {
    ...profileRest,
    altEmail: profileRest.altEmail || null,
  };
  const cleanHero: HeroJson = {
    name: parsed.data.name,
    profileImage: parsed.data.profileImage,
    designations: heroDesignations,
    slideshowImages: (heroSlideshowImages || []).map((img, idx) => ({
      ...img,
      order: idx,
    })),
  };

  try {
    await updateContentJson(
      "profile.json",
      () => cleanProfile,
      "cms: update profile.json"
    );
    await updateContentJson(
      "hero.json",
      () => cleanHero,
      "cms: update hero.json"
    );
    revalidatePortfolio();

    return NextResponse.json({
      profile: {
        ...cleanProfile,
        heroDesignations,
        heroSlideshowImages: cleanHero.slideshowImages,
      },
    });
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
