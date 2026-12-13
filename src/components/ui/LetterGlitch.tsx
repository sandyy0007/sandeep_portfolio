"use client";

import { useEffect, useRef, useState } from "react";

interface LetterGlitchProps {
  glitchSpeed?: number;
}

const DARK_COLORS = ["#1e3a8a", "#3b82f6", "#27272a"];
const LIGHT_COLORS = ["#93c5fd", "#2563eb", "#d4d4d8"];

export function LetterGlitch({ glitchSpeed = 48 }: LetterGlitchProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const update = () =>
      setIsDark(document.documentElement.getAttribute("data-theme") !== "light");
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = isDark ? DARK_COLORS : LIGHT_COLORS;
    const chars = "01ABCDEFGHIJKLMNOPQRSTUVWXYZ<>{}[]/*+=-";
    const fontSize = 13;
    const charWidth = 11;
    const charHeight = 18;
    let animationId = 0;
    let lastTick = 0;

    interface Cell {
      char: string;
      color: string;
    }

    let cols = 0;
    let rows = 0;
    let grid: Cell[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.max(1, Math.ceil(w / charWidth));
      rows = Math.max(1, Math.ceil(h / charHeight));
      grid = Array.from({ length: cols * rows }, () => ({
        char: chars[Math.floor(Math.random() * chars.length)],
        color: palette[Math.floor(Math.random() * palette.length)],
      }));
    };

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
      ctx.textBaseline = "top";

      for (let i = 0; i < grid.length; i++) {
        const x = (i % cols) * charWidth;
        const y = Math.floor(i / cols) * charHeight;
        ctx.fillStyle = grid[i].color;
        ctx.fillText(grid[i].char, x, y);
      }
    };

    const tick = (now: number) => {
      if (now - lastTick >= glitchSpeed) {
        const updates = Math.max(1, Math.floor(grid.length * 0.035));
        for (let i = 0; i < updates; i++) {
          const idx = Math.floor(Math.random() * grid.length);
          if (grid[idx]) {
            grid[idx].char = chars[Math.floor(Math.random() * chars.length)];
            grid[idx].color = palette[Math.floor(Math.random() * palette.length)];
          }
        }
        draw();
        lastTick = now;
      }
      animationId = requestAnimationFrame(tick);
    };

    resize();
    draw();
    animationId = requestAnimationFrame(tick);

    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [isDark, glitchSpeed]);

  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl border border-border bg-surface-alt">
      <canvas
        ref={canvasRef}
        className={`block w-full h-full ${isDark ? "opacity-70" : "opacity-55"}`}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isDark
            ? "radial-gradient(circle at center, rgba(18,18,21,0.12) 0%, rgba(18,18,21,0.92) 85%)"
            : "radial-gradient(circle at center, rgba(244,244,245,0.08) 0%, rgba(244,244,245,0.88) 85%)",
        }}
      />
    </div>
  );
}
