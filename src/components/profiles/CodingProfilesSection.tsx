"use client";

import { Code2, ExternalLink, Github, Terminal } from "lucide-react";
import { GitHubStats, LeetCodeStats } from "@/types";
import { SOCIAL_LINKS } from "@/data/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";

interface CodingProfilesSectionProps {
  github: GitHubStats;
  leetcode: LeetCodeStats;
}

export function CodingProfilesSection({
  github,
  leetcode,
}: CodingProfilesSectionProps) {
  const gfg = SOCIAL_LINKS.find((s) => s.name === "GeeksforGeeks");
  const codolio = SOCIAL_LINKS.find((s) => s.name === "Codolio");

  const total = Math.max(1, leetcode.totalSolved);
  const easyPct = (leetcode.easySolved / total) * 100;
  const medPct = (leetcode.mediumSolved / total) * 100;
  const hardPct = (leetcode.hardSolved / total) * 100;

  return (
    <section id="profiles" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Developer Footprint"
            title="Coding Profiles & Live Telemetry"
            description="Real-time or verified cached statistics from GitHub and LeetCode, alongside verified competitive coding profiles."
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* GitHub Telemetry Panel */}
          <Reveal direction="right">
            <div className="h-full rounded-2xl card-linear p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-surface-alt border border-border text-heading">
                      <Github className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-display font-semibold text-heading">
                        GitHub
                      </h3>
                      <p className="text-xs font-mono text-muted">
                        @{github.username}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-600/25 dark:border-emerald-500/25">
                    {github.isLive ? "Live API" : `Snapshot (${github.lastUpdated})`}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 py-4 border-y border-border mb-5">
                  <div>
                    <div className="text-2xl font-display font-bold text-heading">
                      <AnimatedCounter value={github.publicRepos} />
                    </div>
                    <div className="text-[11px] font-mono text-muted">
                      Public Repos
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-display font-bold text-heading">
                      <AnimatedCounter value={github.totalStars} />
                    </div>
                    <div className="text-[11px] font-mono text-muted">
                      Total Stars
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-display font-bold text-heading">
                      <AnimatedCounter value={github.topLanguages.length} suffix="+" />
                    </div>
                    <div className="text-[11px] font-mono text-muted">
                      Languages
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-mono text-muted mb-2.5">
                    Primary Repository Languages
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {github.topLanguages.map((lang) => (
                      <span
                        key={lang.name}
                        className="px-2.5 py-1 rounded-lg text-xs font-mono bg-surface-alt border border-border text-body"
                      >
                        {lang.name} ({lang.count})
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <a
                  href={`https://github.com/${github.username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                >
                  Open GitHub Profile
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* LeetCode Telemetry Panel */}
          <Reveal direction="left" delay={0.08}>
            <div className="h-full rounded-2xl card-linear p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-600/25 dark:border-amber-500/25 text-amber-700 dark:text-amber-300">
                      <Code2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-display font-semibold text-heading">
                        LeetCode
                      </h3>
                      <p className="text-xs font-mono text-muted">
                        @{leetcode.username}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-600/25 dark:border-emerald-500/25">
                    {leetcode.isLive
                      ? "Live GraphQL"
                      : `Snapshot (${leetcode.lastUpdated})`}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-border mb-4">
                  <div>
                    <div className="text-2xl font-display font-bold text-heading">
                      <AnimatedCounter value={leetcode.totalSolved} />
                    </div>
                    <div className="text-[11px] font-mono text-muted">Total</div>
                  </div>
                  <div>
                    <div className="text-2xl font-display font-bold text-emerald-600 dark:text-emerald-300">
                      <AnimatedCounter value={leetcode.easySolved} />
                    </div>
                    <div className="text-[11px] font-mono text-muted">Easy</div>
                  </div>
                  <div>
                    <div className="text-2xl font-display font-bold text-amber-600 dark:text-amber-300">
                      <AnimatedCounter value={leetcode.mediumSolved} />
                    </div>
                    <div className="text-[11px] font-mono text-muted">Medium</div>
                  </div>
                  <div>
                    <div className="text-2xl font-display font-bold text-rose-600 dark:text-rose-300">
                      <AnimatedCounter value={leetcode.hardSolved} />
                    </div>
                    <div className="text-[11px] font-mono text-muted">Hard</div>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="h-2 w-full rounded-full bg-surface-alt overflow-hidden flex">
                    <div
                      style={{ width: `${easyPct}%` }}
                      className="bg-emerald-500 dark:bg-emerald-400 h-full"
                      title={`Easy: ${leetcode.easySolved}`}
                    />
                    <div
                      style={{ width: `${medPct}%` }}
                      className="bg-amber-500 dark:bg-amber-400 h-full"
                      title={`Medium: ${leetcode.mediumSolved}`}
                    />
                    <div
                      style={{ width: `${hardPct}%` }}
                      className="bg-rose-500 dark:bg-rose-400 h-full"
                      title={`Hard: ${leetcode.hardSolved}`}
                    />
                  </div>
                </div>

                <div className="text-xs text-body flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Global Ranking:{" "}
                    <strong className="text-heading font-mono">
                      #{leetcode.ranking.toLocaleString()}
                    </strong>
                  </span>
                  <span>
                    Contest Rating (Resume):{" "}
                    <strong className="text-heading font-mono">1413</strong>
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <a
                  href={`https://leetcode.com/u/${leetcode.username}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                >
                  Open LeetCode Profile
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Additional Verified Profiles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gfg && (
            <a
              href={gfg.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl card-linear px-5 py-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Terminal className="w-5 h-5 text-emerald-600 dark:text-emerald-300" />
                <div>
                  <h3 className="text-sm sm:text-base font-display font-semibold text-heading">
                    GeeksforGeeks
                  </h3>
                  <p className="text-xs font-mono text-muted">@{gfg.handle}</p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-muted" />
            </a>
          )}

          {codolio && (
            <a
              href={codolio.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl card-linear px-5 py-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Code2 className="w-5 h-5 text-accent" />
                <div>
                  <h3 className="text-sm sm:text-base font-display font-semibold text-heading">
                    Codolio Unified Profile
                  </h3>
                  <p className="text-xs font-mono text-muted">@{codolio.handle}</p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-muted" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
