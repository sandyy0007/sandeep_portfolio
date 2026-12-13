"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { Typewriter } from "@/components/ui/Typewriter";

const DESIGNATIONS = [
  "Software Developer",
  "Full Stack Developer",
  "Web Developer",
  "NPTEL Discipline Star",
  "Open to Work",
  "Computer Science Engineer",
  "AI/ML Enthusiast",
] as const;

export function HeroSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="home"
      className="relative h-screen min-h-[600px] w-full flex flex-col items-center justify-center overflow-hidden"
      style={{
        backgroundImage: `url('${PROFILE.profileImage}')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Dark translucent gradient overlay (consistent across Light & Dark themes) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/55 to-black/75"
      />

      {/* Centered Introduction */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 px-4 sm:px-6 text-center max-w-4xl mx-auto flex flex-col items-center justify-center"
      >
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-bold tracking-tight text-white drop-shadow-sm">
          I am {PROFILE.name}
        </h1>

        <p className="mt-4 sm:mt-5 min-h-[2.5rem] sm:min-h-[3.25rem] flex items-center justify-center text-xl sm:text-3xl md:text-4xl font-medium text-white/95 tracking-tight">
          <Typewriter
            strings={DESIGNATIONS}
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
