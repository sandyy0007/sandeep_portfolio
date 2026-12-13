"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SKILL_CATEGORIES, SkillCategory } from "@/data/skills";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { CustomFieldsDisplay } from "@/components/ui/CustomFieldsDisplay";
import { CustomFieldItem } from "@/types/cms";

const MARQUEE_TECH = [
  "Java",
  "TypeScript",
  "Python",
  "Next.js 15",
  "React 19",
  "React Native",
  "FastAPI",
  "Node.js",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Docker",
  "AWS EC2 & S3",
  "PyTorch",
  "Prisma",
  "Tailwind CSS",
];

export function SkillsSection({
  categories = SKILL_CATEGORIES,
}: {
  categories?: (SkillCategory & { customFields?: CustomFieldItem[] })[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeGroup = categories[activeIndex] || categories[0];
  if (!activeGroup) return null;

  return (
    <section id="skills" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Technical Stack"
            title="Skills & Engineering Domains"
            description="Interactive domain explorer—select a layer to inspect tools used in production systems, internships, and research."
          />
        </Reveal>

        {/* Subtle Tech Marquee */}
        <div className="relative overflow-hidden py-3.5 mb-10 border-y border-border">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background to-transparent z-10" />
          <div className="animate-marquee flex items-center gap-8">
            {[...MARQUEE_TECH, ...MARQUEE_TECH].map((tech, index) => (
              <span
                key={`${tech}-${index}`}
                className="text-xs sm:text-sm font-mono text-muted hover:text-heading transition-colors whitespace-nowrap"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive Split Domain Explorer */}
        <Reveal delay={0.08}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 flex flex-wrap lg:flex-col gap-1.5">
              {categories.map((group, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={group.category}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? "text-heading"
                        : "text-muted hover:text-heading hover:bg-surface-elevated"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="skill-tab-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-accent-soft border border-accent/40 z-0"
                      />
                    )}
                    <span className="relative z-10">{group.category}</span>
                    <span className="relative z-10 text-[11px] font-mono text-accent">
                      {group.items.length}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 rounded-2xl card-linear p-6 sm:p-8 min-h-[260px] flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeGroup.category}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-accent">
                      Domain {String(activeIndex + 1).padStart(2, "0")} /{" "}
                      {String(categories.length).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="text-2xl font-display font-semibold text-heading">
                    {activeGroup.category}
                  </h3>
                  <p className="text-sm text-muted mt-1.5 mb-6">
                    {activeGroup.summary}
                  </p>

                  <div className="flex flex-wrap gap-2.5">
                    {activeGroup.items.map((item) => (
                      <span
                        key={item.name}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono bg-surface-alt border border-border hover:border-border-strong text-heading transition-colors"
                      >
                        <span>{item.name}</span>
                        {item.level && (
                          <span className="px-1.5 py-0.5 rounded bg-accent-soft text-[10px] font-mono text-accent">
                            {item.level}
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                  <CustomFieldsDisplay fields={activeGroup.customFields} />
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>Click any domain to inspect tools &amp; frameworks</span>
                <span className="font-mono text-body">
                  {categories.reduce((acc, c) => acc + c.items.length, 0)} Verified Technologies
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
