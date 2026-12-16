"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { Typewriter } from "@/components/ui/Typewriter";
import { HeroSlideshowImage } from "@/types/cms";
import {
  getActiveSlideshowImages,
  HERO_FADE_IN_MS,
  HERO_FADE_OUT_MS,
  HERO_HOLD_MS,
  sanitizeHeroImageUrl,
} from "@/lib/hero-slideshow";

const DEFAULT_DESIGNATIONS = [
  "Software Developer",
  "Full Stack Developer",
  "Web Developer",
  "NPTEL Discipline Star",
  "Open to Work",
  "Computer Science Engineer",
  "AI/ML Enthusiast",
];

type SlidePhase = "fade-in" | "hold" | "fade-out";

export function HeroSection({
  name = PROFILE.name,
  profileImage = PROFILE.profileImage,
  designations = DEFAULT_DESIGNATIONS,
  slideshowImages,
}: {
  name?: string;
  profileImage?: string;
  designations?: string[];
  slideshowImages?: HeroSlideshowImage[];
}) {
  const prefersReduced = useReducedMotion();
  const safeFallback = sanitizeHeroImageUrl(profileImage, PROFILE.profileImage);

  const slides = useMemo(
    () => getActiveSlideshowImages(slideshowImages, safeFallback),
    [slideshowImages, safeFallback]
  );

  const isAnimatedSlideshow = slides.length > 1 && !prefersReduced;

  const [activeIndex, setActiveIndex] = useState(0);
  const [phase, setPhase] = useState<SlidePhase>(
    isAnimatedSlideshow ? "fade-in" : "hold"
  );
  const [opacity, setOpacity] = useState<number>(isAnimatedSlideshow ? 0 : 1);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);

  const clearScheduled = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  // Clamp activeIndex if slides list shrinks from CMS updates
  const safeIndex = activeIndex % slides.length;
  const currentSlide = slides[safeIndex];
  const nextSlide = slides[(safeIndex + 1) % slides.length];

  // Pause/resume cleanly when browser tab visibility changes
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // Preload next image
  useEffect(() => {
    if (!isAnimatedSlideshow || !nextSlide?.url) return;
    const preloader = new window.Image();
    preloader.src = nextSlide.url;
  }, [isAnimatedSlideshow, nextSlide?.url]);

  // Exact 5s fade-in -> 3s hold -> 5s fade-out (13s cycle) state machine
  useEffect(() => {
    clearScheduled();

    if (!isAnimatedSlideshow) {
      setPhase("hold");
      setOpacity(1);
      return;
    }

    if (isTabHidden) {
      return;
    }

    setPhase("fade-in");
    setOpacity(0);

    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = window.requestAnimationFrame(() => {
        setOpacity(1);
      });
    });

    const holdTimer = window.setTimeout(() => {
      setPhase("hold");
      setOpacity(1);
    }, HERO_FADE_IN_MS);

    const fadeOutTimer = window.setTimeout(() => {
      setPhase("fade-out");
      setOpacity(0);
    }, HERO_FADE_IN_MS + HERO_HOLD_MS);

    const nextTimer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, HERO_FADE_IN_MS + HERO_HOLD_MS + HERO_FADE_OUT_MS);

    timersRef.current.push(holdTimer, fadeOutTimer, nextTimer);

    return clearScheduled;
  }, [safeIndex, slides.length, isAnimatedSlideshow, isTabHidden]);

  const currentSrc = failedIds[currentSlide.id] ? safeFallback : currentSlide.url;
  const transitionMs =
    phase === "fade-in"
      ? HERO_FADE_IN_MS
      : phase === "fade-out"
      ? HERO_FADE_OUT_MS
      : 0;

  return (
    <section
      id="home"
      className="relative w-full h-[100svh] min-h-[540px] sm:min-h-[600px] max-h-[1080px] flex flex-col items-center justify-center overflow-hidden bg-black"
    >
      {/* Fixed, synchronized dual-layer slideshow container */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none"
      >
        {/* Layer 1: Subtle blurred full-bleed background (natural colors visible) */}
        <img
          key={`bg-${currentSlide.id}`}
          src={currentSrc}
          alt=""
          draggable={false}
          style={{
            opacity,
            transition: isAnimatedSlideshow
              ? `opacity ${transitionMs}ms ease-in-out`
              : undefined,
          }}
          className="absolute inset-0 z-0 w-full h-full object-cover object-center scale-110 blur-[14px] select-none will-change-[opacity]"
        />

        {/* Layer 2: Non-cropping centered foreground */}
        <img
          key={`fg-${currentSlide.id}`}
          src={currentSrc}
          alt={`${name} — Software Developer`}
          draggable={false}
          onError={() =>
            setFailedIds((prev) =>
              prev[currentSlide.id] ? prev : { ...prev, [currentSlide.id]: true }
            )
          }
          style={{
            opacity,
            transition: isAnimatedSlideshow
              ? `opacity ${transitionMs}ms ease-in-out`
              : undefined,
          }}
          className="relative z-[1] w-full h-full max-w-full max-h-full object-contain object-center select-none will-change-[opacity]"
        />
      </div>

      {/* Subtle dark gradient overlay for readable text without blacking out the background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[2] bg-gradient-to-b from-black/35 via-black/20 to-black/55 pointer-events-none"
      />

      {/* Centered Introduction */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 px-4 sm:px-6 text-center max-w-4xl mx-auto flex flex-col items-center justify-center"
      >
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-bold tracking-tight text-white drop-shadow-sm">
          I am {name}
        </h1>

        <p className="mt-4 sm:mt-5 min-h-[2.5rem] sm:min-h-[3.25rem] flex items-center justify-center text-xl sm:text-3xl md:text-4xl font-medium text-white/95 tracking-tight">
          <Typewriter
            strings={designations.length > 0 ? designations : DEFAULT_DESIGNATIONS}
            cursorClassName="bg-white"
          />
        </p>
      </motion.div>

      {/* Bottom Scroll-Down Cue */}
      <a
        href="#about"
        aria-label="Scroll to About section"
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-white/80 hover:text-white transition-colors"
      >
        <span className="text-[11px] font-mono uppercase tracking-[0.2em]">
          Scroll
        </span>
        <motion.span
          animate={prefersReduced ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="w-5 h-5" />
        </motion.span>
      </a>
    </section>
  );
}
