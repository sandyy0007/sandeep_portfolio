"use client";

import { useEffect, useState } from "react";

interface TypewriterProps {
  strings: readonly string[];
  typingSpeedMs?: number;
  deletingSpeedMs?: number;
  pauseAfterTypeMs?: number;
  pauseBeforeNextMs?: number;
  className?: string;
  cursorClassName?: string;
}

export function Typewriter({
  strings,
  typingSpeedMs = 55,
  deletingSpeedMs = 30,
  pauseAfterTypeMs = 1400,
  pauseBeforeNextMs = 220,
  className = "",
  cursorClassName = "bg-accent",
}: TypewriterProps) {
  const [mounted, setMounted] = useState(false);
  const [stringIndex, setStringIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!mounted || strings.length === 0) return;

    if (reducedMotion) {
      const id = window.setInterval(() => {
        setStringIndex((prev) => (prev + 1) % strings.length);
      }, 2800);
      return () => window.clearInterval(id);
    }

    const current = strings[stringIndex] ?? "";
    let timerId = 0;

    if (!isDeleting) {
      if (charCount < current.length) {
        timerId = window.setTimeout(() => {
          setCharCount((c) => c + 1);
        }, typingSpeedMs);
      } else {
        timerId = window.setTimeout(() => {
          setIsDeleting(true);
        }, pauseAfterTypeMs);
      }
    } else {
      if (charCount > 0) {
        timerId = window.setTimeout(() => {
          setCharCount((c) => c - 1);
        }, deletingSpeedMs);
      } else {
        timerId = window.setTimeout(() => {
          setIsDeleting(false);
          setStringIndex((prev) => (prev + 1) % strings.length);
        }, pauseBeforeNextMs);
      }
    }

    return () => window.clearTimeout(timerId);
  }, [
    mounted,
    reducedMotion,
    strings,
    stringIndex,
    charCount,
    isDeleting,
    typingSpeedMs,
    deletingSpeedMs,
    pauseAfterTypeMs,
    pauseBeforeNextMs,
  ]);

  const currentString = strings[stringIndex] ?? "";
  const displayedText = !mounted
    ? strings[0] ?? ""
    : reducedMotion
      ? currentString
      : currentString.slice(0, charCount);

  return (
    <span className={`inline-flex items-baseline ${className}`}>
      <span aria-live="polite" aria-atomic="true">
        {displayedText}
      </span>
      <span
        aria-hidden="true"
        className={`inline-block w-[3px] h-[0.95em] ml-1.5 align-baseline animate-pulse ${cursorClassName}`}
      />
    </span>
  );
}
