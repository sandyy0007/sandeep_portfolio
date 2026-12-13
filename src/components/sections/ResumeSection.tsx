"use client";

import { useState } from "react";
import { Download, Eye, EyeOff, FileText } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

export function ResumeSection({
  resumePdfPath = PROFILE.resumePdfPath,
}: {
  resumePdfPath?: string;
}) {
  const [showViewer, setShowViewer] = useState(false);

  return (
    <section id="resume" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Curriculum Vitae"
            title="Resume"
            description="View or download the original, unmodified resume PDF."
          />
        </Reveal>

        <Reveal delay={0.08}>
          <div className="rounded-2xl card-linear p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-accent">
                  <FileText className="w-4 h-4" />
                  Sandeep_Resume.pdf
                </div>
                <h3 className="text-xl font-display font-semibold text-heading">
                  Executive Technical Summary
                </h3>
                <p className="text-sm text-body leading-relaxed">
                  B.Tech Computer Science &amp; Engineering (9.60 CGPA) • Software
                  Development Intern at Winners Creek • 8 NPTEL Certifications
                  (NPTEL Discipline Star &apos;25) • 470+ LeetCode Solved •
                  Full-Stack, Mobile (React Native / Capacitor), AWS/Docker, and
                  Applied AI/ML.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowViewer((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-surface-alt hover:border-border-strong text-sm font-medium text-heading transition-colors"
                >
                  {showViewer ? (
                    <>
                      <EyeOff className="w-4 h-4 text-accent" />
                      Hide Preview
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4 text-accent" />
                      View Resume
                    </>
                  )}
                </button>

                <a
                  href={resumePdfPath}
                  download="Sandeep_Resume.pdf"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </a>
              </div>
            </div>

            {showViewer && (
              <div className="mt-6 pt-6 border-t border-border">
                <iframe
                  src={resumePdfPath}
                  title="Sandeep Resume PDF"
                  className="w-full h-[640px] rounded-xl border border-border bg-white"
                />
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
