"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Cpu, Layers, Smartphone } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { ENGINEERING_CAPABILITIES } from "@/data/skills";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { CustomFieldsDisplay } from "@/components/ui/CustomFieldsDisplay";
import { CustomFieldItem, EngineeringCapabilityItem } from "@/types/cms";

const CAPABILITY_ICONS = [Layers, Smartphone, Cpu];

export function AboutSection({
  about = PROFILE.about,
  capabilities = ENGINEERING_CAPABILITIES,
  customFields,
}: {
  about?: {
    summary: string;
    philosophy: string;
    problemSolving: string;
    goals: string;
  };
  capabilities?: EngineeringCapabilityItem[];
  customFields?: CustomFieldItem[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="about" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="About Me"
            title="Engineering Mindset & Journey"
            description="Combining strong computer science fundamentals with hands-on full-stack, mobile, cloud, and applied AI execution."
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Editorial Narrative */}
          <Reveal direction="right" className="lg:col-span-7 space-y-5">
            <div className="pl-5 border-l-2 border-accent/60 space-y-4 text-sm sm:text-base text-body leading-relaxed">
              <p>{about.summary}</p>
              <p>{about.philosophy}</p>
              <p>{about.problemSolving}</p>
            </div>

            <div className="pt-2 flex items-start gap-3 text-sm text-body">
              <span className="mt-1.5 w-2 h-2 rounded-full bg-accent-lime shrink-0" />
              <p>
                <span className="font-semibold text-heading">Career Focus: </span>
                {about.goals}
              </p>
            </div>

            <CustomFieldsDisplay fields={customFields} />
          </Reveal>

          {/* Interactive Capability Rows */}
          <Reveal direction="left" delay={0.08} className="lg:col-span-5">
            <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-muted mb-3">
              Core Engineering Pillars
            </h3>
            <div className="divide-y divide-border border-y border-border">
              {capabilities.map((cap, idx) => {
                const Icon = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length];
                const isOpen = openIndex === idx;
                return (
                  <div key={cap.title} className="py-1">
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-3 py-3.5 text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`p-2 rounded-lg transition-colors ${
                            isOpen
                              ? "bg-accent text-white"
                              : "bg-surface border border-border text-accent group-hover:bg-accent-soft"
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                        </span>
                        <span className="text-sm sm:text-base font-medium text-heading group-hover:text-accent transition-colors">
                          {cap.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-muted transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-heading" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.ul
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden pl-11 pr-2 pb-4 space-y-2 text-xs sm:text-sm text-muted"
                        >
                          {cap.details.map((detail) => (
                            <li key={detail} className="flex items-start gap-2">
                              <span className="text-accent mt-0.5">›</span>
                              <span>{detail}</span>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
