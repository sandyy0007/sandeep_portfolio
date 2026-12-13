"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, ExternalLink, FileText } from "lucide-react";
import { EXPERIENCE } from "@/data/experience";
import { ExperienceItem } from "@/types";
import { CustomFieldItem } from "@/types/cms";
import { CustomFieldsDisplay } from "@/components/ui/CustomFieldsDisplay";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import { Reveal } from "@/components/ui/Reveal";

type ExperienceWithCustom = ExperienceItem & {
  employmentType?: string | null;
  description?: string | null;
  customFields?: CustomFieldItem[];
};

export function ExperienceSection({
  experiences = EXPERIENCE,
}: {
  experiences?: ExperienceWithCustom[];
}) {
  const [selectedId, setSelectedId] = useState(experiences[0]?.id || "");
  const active = experiences.find((e) => e.id === selectedId) || experiences[0];
  if (!active) return null;

  return (
    <section id="experience" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Experience"
            title="Internships & Industrial Training"
            description="Interactive role explorer—select an engagement to inspect responsibilities, tech stack, and verified offer/completion documents."
          />
        </Reveal>

        <Reveal delay={0.08}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Organization Selector List */}
            <div className="lg:col-span-5 flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
              {experiences.map((exp) => {
                const isSelected = exp.id === active.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setSelectedId(exp.id)}
                    className={`relative shrink-0 lg:shrink text-left px-4 py-3 rounded-xl border transition-all ${
                      isSelected
                        ? "border-accent/50 text-heading bg-accent-soft"
                        : "border-border bg-surface text-muted hover:text-heading hover:border-border-strong"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-display font-semibold text-heading">
                        {exp.organization}
                      </span>
                      <span className="text-[10px] font-mono text-accent hidden sm:inline">
                        {exp.duration.split("–")[0].trim()}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-0.5 truncate">{exp.role}</p>
                  </button>
                );
              })}
            </div>

            {/* Right: Detailed Experience Panel */}
            <div className="lg:col-span-7 rounded-2xl card-linear p-6 sm:p-8 min-h-[340px] flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-border">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-xl sm:text-2xl font-display font-semibold text-heading">
                          {active.role}
                        </h3>
                        <VerificationBadge status={active.verificationStatus} />
                      </div>
                      <p className="text-sm text-accent font-medium mt-1 flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5" />
                        {active.organization} ·{" "}
                        <span className="text-muted font-normal">{active.domain}</span>
                      </p>
                    </div>
                    <div className="text-xs font-mono text-muted sm:text-right">
                      <div>{active.duration}</div>
                      <div className="mt-0.5">{active.location}</div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-muted mb-2">
                        Key Responsibilities
                      </h4>
                      <ul className="space-y-2 text-sm text-body">
                        {active.responsibilities.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="text-accent mt-0.5">›</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-muted mb-2">
                        Outcomes
                      </h4>
                      <ul className="space-y-1.5 text-sm text-body">
                        {active.achievements.map((ach) => (
                          <li key={ach} className="flex items-start gap-2">
                            <span className="text-emerald-600 dark:text-emerald-400 mt-0.5">
                              ✓
                            </span>
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <CustomFieldsDisplay fields={active.customFields} />
                </motion.div>
              </AnimatePresence>

              <div className="mt-6 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {active.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-surface-alt border border-border text-body"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {active.credentialId && (
                    <span className="font-mono text-muted">
                      ID: {active.credentialId}
                    </span>
                  )}
                  {active.evidencePath && (
                    <a
                      href={active.evidencePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-accent hover:underline font-medium"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      View Document
                    </a>
                  )}
                  {active.verificationUrl && (
                    <a
                      href={active.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 hover:underline font-medium"
                    >
                      Verify
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
