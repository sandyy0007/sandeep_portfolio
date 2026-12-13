"use client";

import { useEffect, useRef } from "react";

interface TrailPoint {
  x: number;
  y: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
}

export function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Only enable on devices with a fine pointer and when reduced motion is not requested
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const TRAIL_LEN = 12;
    const mouse = { x: -100, y: -100, active: false };
    const trail: TrailPoint[] = Array.from({ length: TRAIL_LEN }, () => ({
      x: -100,
      y: -100,
    }));
    const ripples: Ripple[] = [];
    let hoveringInteractive = false;
    let clickAccentFrames = 0;
    let rafId = 0;

    const isInteractiveTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest('a, button, [role="button"], input, textarea, select')
      );
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!mouse.active) {
        mouse.active = true;
        for (const p of trail) {
          p.x = mouse.x;
          p.y = mouse.y;
        }
      }
      hoveringInteractive = isInteractiveTarget(e.target);
    };

    const onMouseDown = (e: MouseEvent) => {
      clickAccentFrames = 18;
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 4,
        alpha: 0.65,
        color: hoveringInteractive
          ? isDark
            ? "96, 165, 250"
            : "29, 78, 216"
          : isDark
            ? "59, 130, 246"
            : "37, 99, 235",
      });
    };

    const onMouseLeave = () => {
      mouse.active = false;
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (mouse.active) {
        // Snake-like smooth follow
        trail[0].x += (mouse.x - trail[0].x) * 0.42;
        trail[0].y += (mouse.y - trail[0].y) * 0.42;
        for (let i = 1; i < TRAIL_LEN; i++) {
          trail[i].x += (trail[i - 1].x - trail[i].x) * 0.36;
          trail[i].y += (trail[i - 1].y - trail[i].y) * 0.36;
        }

        const isDark =
          document.documentElement.getAttribute("data-theme") === "dark";
        const rgb =
          clickAccentFrames > 0
            ? isDark
              ? "96, 165, 250"
              : "29, 78, 216"
            : hoveringInteractive
              ? isDark
                ? "96, 165, 250"
                : "29, 78, 216"
              : isDark
                ? "59, 130, 246"
                : "37, 99, 235";

        if (clickAccentFrames > 0) clickAccentFrames--;

        // Draw subtle trailing dots
        for (let i = TRAIL_LEN - 1; i >= 0; i--) {
          const ratio = 1 - i / TRAIL_LEN;
          const radius = i === 0 ? (hoveringInteractive ? 6 : 4) : 2.6 * ratio;
          const alpha = i === 0 ? 0.85 : 0.32 * ratio;
          ctx.beginPath();
          ctx.arc(trail[i].x, trail[i].y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
          ctx.fill();
        }

        // Hover ring around interactive elements
        if (hoveringInteractive) {
          ctx.beginPath();
          ctx.arc(trail[0].x, trail[0].y, 13, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rgb}, 0.45)`;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
      }

      // Click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 2.2;
        rp.alpha -= 0.035;
        if (rp.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rp.color}, ${rp.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("resize", resize);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] hidden md:block"
    />
  );
}
