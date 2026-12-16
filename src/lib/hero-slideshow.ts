import { HeroSlideshowImage } from "@/types/cms";

export const HERO_FADE_IN_MS = 5000;
export const HERO_HOLD_MS = 3000;
export const HERO_FADE_OUT_MS = 5000;
export const HERO_CYCLE_MS = HERO_FADE_IN_MS + HERO_HOLD_MS + HERO_FADE_OUT_MS; // 13000ms

export function sanitizeHeroImageUrl(url: string, fallback: string): string {
  const trimmed = (url || "").trim();
  if (
    (trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("/")) &&
    !/['"()\\\n\r]/.test(trimmed)
  ) {
    return trimmed;
  }
  return fallback;
}

export interface ResolvedHeroSlide {
  id: string;
  url: string;
  filename: string;
}

export function getActiveSlideshowImages(
  slideshowImages: HeroSlideshowImage[] | undefined,
  fallbackImage: string
): ResolvedHeroSlide[] {
  const safeFallback = sanitizeHeroImageUrl(
    fallbackImage,
    "/assets/sandeep-profile.jpg"
  );

  const enabled = (slideshowImages || [])
    .filter((img) => img.enabled && Boolean(img.url))
    .sort((a, b) => a.order - b.order)
    .map((img) => ({
      id: img.id,
      url: sanitizeHeroImageUrl(img.url, safeFallback),
      filename: img.filename || "hero-image",
    }));

  if (enabled.length === 0) {
    return [
      {
        id: "hero-fallback",
        url: safeFallback,
        filename: "profile-fallback",
      },
    ];
  }

  return enabled;
}
