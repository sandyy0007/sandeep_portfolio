"use client";

import { GraduationCap } from "lucide-react";
import { EDUCATION } from "@/data/education";
import { EducationItem } from "@/types";
import { CustomFieldItem } from "@/types/cms";
import { CustomFieldsDisplay } from "@/components/ui/CustomFieldsDisplay";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";

export function EducationSection({
  education = EDUCATION,
}: {
  education?: (EducationItem & { customFields?: CustomFieldItem[] })[];
}) {
  if (education.length === 0) return null;
  const [btech, ...schools] = education;

  return (
    <section id="education" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Academic Background"
            title="Education"
            description="Strong academic consistency across computer science engineering and secondary schooling."
          />
        </Reveal>

        {/* Flagship B.Tech Banner */}
        <Reveal direction="scale" className="mb-5">
          <div className="rounded-2xl card-linear p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-accent">
                <GraduationCap className="w-4 h-4" />
                <span>{btech.duration}</span>
                <span>·</span>
                <span>{btech.affiliation}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-display font-bold text-heading">
                {btech.degree}
              </h3>
              <p className="text-sm sm:text-base text-body">{btech.institution}</p>
              <ul className="pt-2 space-y-1 text-xs sm:text-sm text-muted">
                {btech.highlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2">
                    <span className="text-accent">›</span>
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
              <CustomFieldsDisplay fields={btech.customFields} compact />
            </div>

            <div className="shrink-0 rounded-2xl border border-accent/30 bg-surface-alt px-6 py-5 text-center">
              <div className="text-xs font-mono uppercase tracking-wider text-muted">
                Current {btech.scoreLabel}
              </div>
              <div className="text-3xl sm:text-4xl font-display font-bold text-heading mt-1">
                <AnimatedCounter value={9.6} decimals={2} suffix=" / 10" />
              </div>
            </div>
          </div>
        </Reveal>

        {/* Compact Schooling Strip */}
        <Reveal delay={0.1}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schools.map((edu) => (
              <div
                key={edu.id}
                className="flex items-center justify-between gap-4 rounded-xl card-linear px-5 py-4"
              >
                <div>
                  <span className="text-[11px] font-mono text-accent">
                    {edu.duration}
                  </span>
                  <h4 className="text-sm sm:text-base font-display font-semibold text-heading">
                    {edu.degree}
                  </h4>
                  <p className="text-xs text-muted mt-0.5">{edu.institution}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] font-mono uppercase text-muted">
                    {edu.scoreLabel}
                  </div>
                  <div className="text-lg font-display font-bold text-heading">
                    {edu.scoreValue}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
