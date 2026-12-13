"use client";

import { Award, ExternalLink, FileText, Trophy } from "lucide-react";
import { ACHIEVEMENTS } from "@/data/achievements";
import { AchievementItem } from "@/types";
import { CustomFieldItem } from "@/types/cms";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/ui/Reveal";

export function AchievementsSection({
  achievements = ACHIEVEMENTS,
}: {
  achievements?: (AchievementItem & { customFields?: CustomFieldItem[] })[];
}) {
  const featured = achievements.slice(0, 2);
  const others = achievements.slice(2);

  return (
    <section id="achievements" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Recognition"
            title="Achievements & Milestones"
            description="Academic honors, national competition awards, competitive programming milestones, teaching impact, and leadership."
          />
        </Reveal>

        {/* Top Spotlight Bento Pair */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          {featured.map((ach) => (
            <StaggerItem key={ach.id}>
              <div className="h-full rounded-2xl card-linear p-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-accent">
                      <Trophy className="w-4 h-4" />
                      {ach.category}
                    </span>
                    <VerificationBadge status={ach.verificationStatus} />
                  </div>

                  <h3 className="text-xl font-display font-bold text-heading">
                    {ach.title}
                  </h3>
                  <p className="text-xs font-mono text-muted mt-0.5">{ach.date}</p>
                  <p className="mt-3 text-sm text-body leading-relaxed">
                    {ach.description}
                  </p>
                </div>

                {(ach.evidencePath || ach.verificationUrl) && (
                  <div className="mt-5 pt-3 border-t border-border flex items-center gap-4 text-xs">
                    {ach.evidencePath && (
                      <a
                        href={ach.evidencePath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-accent hover:underline font-medium"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        View Proof
                      </a>
                    )}
                    {ach.verificationUrl && (
                      <a
                        href={ach.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 hover:underline font-medium"
                      >
                        <Award className="w-3.5 h-3.5" />
                        Verify Online
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Compact Secondary Tiles */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {others.map((ach) => (
            <StaggerItem key={ach.id}>
              <div className="h-full rounded-xl card-linear p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-mono text-accent">
                      {ach.date}
                    </span>
                    <VerificationBadge status={ach.verificationStatus} />
                  </div>
                  <h3 className="text-base font-display font-semibold text-heading">
                    {ach.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
                    {ach.description}
                  </p>
                </div>

                {(ach.evidencePath || ach.verificationUrl) && (
                  <div className="mt-4 pt-3 border-t border-border flex items-center gap-3 text-xs">
                    {ach.evidencePath && (
                      <a
                        href={ach.evidencePath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-accent hover:underline"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Proof
                      </a>
                    )}
                    {ach.verificationUrl && (
                      <a
                        href={ach.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 hover:underline"
                      >
                        Verify
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
