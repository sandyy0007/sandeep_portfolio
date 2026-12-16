import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  getActiveSlideshowImages,
  HERO_CYCLE_MS,
  HERO_FADE_IN_MS,
  HERO_FADE_OUT_MS,
  HERO_HOLD_MS,
  sanitizeHeroImageUrl,
} from "@/lib/hero-slideshow";
import { heroSlideshowImageSchema } from "@/lib/validation";

describe("Hero Slideshow Timing & Resolution", () => {
  it("uses the exact 5s fade-in + 3s hold + 5s fade-out (13s) cycle", () => {
    expect(HERO_FADE_IN_MS).toBe(5000);
    expect(HERO_HOLD_MS).toBe(3000);
    expect(HERO_FADE_OUT_MS).toBe(5000);
    expect(HERO_CYCLE_MS).toBe(13000);
  });

  it("filters disabled images, sorts by order, and preserves enabled slides", () => {
    const slides = getActiveSlideshowImages(
      [
        { id: "2", url: "/uploads/hero/sandy2.png", filename: "sandy2.png", enabled: true, order: 2 },
        { id: "3", url: "/uploads/hero/disabled.png", filename: "disabled.png", enabled: false, order: 0 },
        { id: "1", url: "/uploads/hero/sandy1.png", filename: "sandy1.png", enabled: true, order: 1 },
      ],
      "/assets/sandeep-profile.jpg"
    );

    expect(slides).toHaveLength(2);
    expect(slides[0].url).toBe("/uploads/hero/sandy1.png");
    expect(slides[1].url).toBe("/uploads/hero/sandy2.png");
  });

  it("falls back to profileImage when zero images or all images are disabled", () => {
    const emptySlides = getActiveSlideshowImages([], "/assets/sandeep-profile.jpg");
    expect(emptySlides).toHaveLength(1);
    expect(emptySlides[0].url).toBe("/assets/sandeep-profile.jpg");

    const disabledSlides = getActiveSlideshowImages(
      [{ id: "1", url: "/uploads/hero/sandy1.png", filename: "sandy1.png", enabled: false, order: 0 }],
      "/assets/sandeep-profile.jpg"
    );
    expect(disabledSlides).toHaveLength(1);
    expect(disabledSlides[0].url).toBe("/assets/sandeep-profile.jpg");
  });

  it("rejects unsafe URLs and sanitizes CSS/XSS vectors", () => {
    expect(sanitizeHeroImageUrl("javascript:alert(1)", "/assets/sandeep-profile.jpg")).toBe(
      "/assets/sandeep-profile.jpg"
    );
    expect(sanitizeHeroImageUrl("/uploads/hero/sandy1.png", "/assets/sandeep-profile.jpg")).toBe(
      "/uploads/hero/sandy1.png"
    );

    expect(
      heroSlideshowImageSchema.safeParse({
        id: "1",
        url: "javascript:alert(1)",
        filename: "bad.png",
        enabled: true,
        order: 0,
      }).success
    ).toBe(false);
  });

  it("ships sandy1.png and sandy2.png in public/uploads/hero and content/hero.json", () => {
    const heroJson = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "content/hero.json"), "utf-8")
    );
    expect(heroJson.slideshowImages).toHaveLength(2);
    expect(heroJson.slideshowImages[0].url).toBe("/uploads/hero/sandy1.png");
    expect(heroJson.slideshowImages[1].url).toBe("/uploads/hero/sandy2.png");

    expect(
      fs.existsSync(path.join(process.cwd(), "public/uploads/hero/sandy1.png"))
    ).toBe(true);
    expect(
      fs.existsSync(path.join(process.cwd(), "public/uploads/hero/sandy2.png"))
    ).toBe(true);
  });
});
