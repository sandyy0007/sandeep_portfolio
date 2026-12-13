"use client";

import { BookOpen, Download, FileText } from "lucide-react";
import { RESEARCH_PAPERS } from "@/data/research";
import { ResearchPaper } from "@/types";
import { CustomFieldItem } from "@/types/cms";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/ui/Reveal";

export function ResearchSection({
  papers = RESEARCH_PAPERS,
}: {
  papers?: (ResearchPaper & { customFields?: CustomFieldItem[] })[];
}) {
  return (
    <section id="research" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Research & Manuscripts"
            title="Research Papers"
            description="First-author technical manuscripts authored with Computer Science faculty at Arya College of Engineering & IT, Jaipur."
          />
        </Reveal>

        <StaggerContainer className="divide-y divide-border border-y border-border">
          {papers.map((paper, idx) => (
            <StaggerItem key={paper.id}>
              <article className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-display font-bold text-accent/70 font-mono">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-600/25 dark:border-sky-500/25">
                      {paper.status}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-accent flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    {paper.researchArea}
                  </p>
                  <p className="text-xs text-muted">
                    <span className="text-heading font-medium">Authors:</span>{" "}
                    {paper.authors.join(", ")}
                  </p>
                  {paper.conferenceInfo && (
                    <p className="text-xs text-muted">{paper.conferenceInfo}</p>
                  )}

                  {paper.pdfPath && (
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <a
                        href={paper.pdfPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-soft text-accent border border-accent/25 text-xs font-medium hover:bg-accent hover:text-white transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Read PDF
                      </a>
                      <a
                        href={paper.pdfPath}
                        download
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-heading"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download
                      </a>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-8 space-y-4">
                  <h3 className="text-xl sm:text-2xl font-display font-semibold text-heading leading-snug">
                    {paper.title}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="pl-3.5 border-l border-border">
                      <h4 className="text-[11px] font-mono uppercase tracking-wider text-muted mb-1">
                        Abstract Summary
                      </h4>
                      <p className="text-body text-xs sm:text-sm leading-relaxed">
                        {paper.abstract}
                      </p>
                    </div>
                    <div className="pl-3.5 border-l border-accent/40">
                      <h4 className="text-[11px] font-mono uppercase tracking-wider text-accent mb-1">
                        Technical Contribution
                      </h4>
                      <p className="text-body text-xs sm:text-sm leading-relaxed">
                        {paper.technicalContribution}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
