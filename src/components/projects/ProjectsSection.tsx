"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ExternalLink,
  FolderGit2,
  Github,
  Layers,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { ProjectCaseStudy } from "@/types";
import { CustomFieldItem } from "@/types/cms";
import { CustomFieldsDisplay } from "@/components/ui/CustomFieldsDisplay";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

const CATEGORIES = ["All", "Full-Stack", "Mobile", "AI/ML", "Systems & Web"] as const;

type ProjectWithCustom = ProjectCaseStudy & {
  imageUrl?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  customFields?: CustomFieldItem[];
};

export function ProjectsSection({
  projects = PROJECTS,
}: {
  projects?: ProjectWithCustom[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeProject, setActiveProject] = useState<ProjectWithCustom | null>(null);

  const filteredProjects =
    selectedCategory === "All"
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  const showFlagship = selectedCategory === "All" && filteredProjects.length > 0;
  const flagship = showFlagship ? filteredProjects[0] : null;
  const secondaryFeatured = showFlagship ? filteredProjects.slice(1, 3) : [];
  const restProjects = showFlagship ? filteredProjects.slice(3) : filteredProjects;

  return (
    <section id="projects" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Featured Work"
            title="Engineering Projects & Case Studies"
            description="Selected full-stack platforms, mobile applications, and AI/ML systems—presented with architecture, individual vs. team contribution, and repository links."
          />
        </Reveal>

        {/* Animated Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                  active
                    ? "text-white"
                    : "text-muted hover:text-heading bg-surface border border-border"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="project-filter-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-accent z-0"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Flagship Full-Width Bento Showcase */}
        {flagship && (
          <Reveal direction="scale" className="mb-6">
            <article className="group rounded-2xl card-linear p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-accent text-white">
                      <Sparkles className="w-3 h-3" />
                      Flagship Project
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-accent-soft text-accent border border-accent/25">
                      {flagship.category}
                    </span>
                    <span className="text-xs font-mono text-emerald-700 dark:text-emerald-300">
                      {flagship.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl sm:text-3xl font-display font-bold text-heading group-hover:text-accent transition-colors">
                      {flagship.title}
                    </h3>
                    <p className="text-sm text-muted mt-1">{flagship.subtitle}</p>
                  </div>

                  <p className="text-sm sm:text-base text-body leading-relaxed">
                    {flagship.overview}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {flagship.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-lg text-xs font-mono bg-surface-alt border border-border text-body"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveProject(flagship)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-heading text-background text-xs sm:text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all"
                    >
                      View Case Study
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                    <a
                      href={flagship.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-surface-alt hover:border-border-strong text-xs sm:text-sm text-heading transition-colors"
                    >
                      <Github className="w-4 h-4" />
                      GitHub
                    </a>
                    {flagship.liveUrl && (
                      <a
                        href={flagship.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-accent/40 bg-accent-soft text-xs sm:text-sm text-accent hover:bg-accent hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>

                {/* Architecture Snapshot */}
                <div className="lg:col-span-5 rounded-xl border border-border bg-surface-alt p-5 space-y-3">
                  <p className="text-xs font-mono uppercase tracking-wider text-accent flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Architecture &amp; Scale
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-body">
                    {flagship.architecture.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <span className="text-accent mt-0.5">›</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-3 border-t border-border flex flex-wrap gap-1.5">
                    {flagship.highlights.map((hl) => (
                      <span
                        key={hl}
                        className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-600/20 dark:border-emerald-500/20"
                      >
                        {hl}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        )}

        {/* Secondary Featured 2-Column Row */}
        {secondaryFeatured.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {secondaryFeatured.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col justify-between rounded-2xl card-linear p-6 hover:-translate-y-0.5 transition-transform"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-accent-soft text-accent border border-accent/25">
                      {project.category}
                    </span>
                    <span className="text-[11px] text-muted font-mono">
                      {project.status}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-display font-semibold text-heading group-hover:text-accent transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-xs text-muted mt-1 mb-3">{project.subtitle}</p>
                  <p className="text-sm text-body leading-relaxed">
                    {project.overview}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {project.highlights.map((hl) => (
                      <span
                        key={hl}
                        className="px-2.5 py-0.5 rounded-md text-[11px] bg-surface-alt text-body border border-border"
                      >
                        {hl}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {project.techStack.slice(0, 6).map((tech) => (
                      <span key={tech} className="text-[11px] font-mono text-muted">
                        #{tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-heading hover:text-accent transition-colors"
                  >
                    View Case Study
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} GitHub Repository`}
                    className="p-2 rounded-lg border border-border bg-surface-alt hover:border-border-strong text-muted hover:text-heading transition-colors"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Compact Remaining / Filtered Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {restProjects.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.22 }}
                className="group flex flex-col justify-between rounded-2xl card-linear p-5 hover:-translate-y-0.5 transition-transform"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-surface-alt text-accent border border-border">
                      {project.category}
                    </span>
                    <span className="text-[11px] text-muted font-mono">
                      {project.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-display font-semibold text-heading group-hover:text-accent transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-xs text-muted mt-0.5 mb-2.5">{project.subtitle}</p>
                  <p className="text-xs sm:text-sm text-body leading-relaxed line-clamp-3">
                    {project.overview}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {project.techStack.slice(0, 4).map((tech) => (
                      <span key={tech} className="text-[11px] font-mono text-muted">
                        #{tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-border flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-heading hover:text-accent transition-colors"
                  >
                    View Case Study
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-2">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.title} GitHub Repository`}
                      className="p-1.5 rounded-lg border border-border bg-surface-alt hover:border-border-strong text-muted hover:text-heading transition-colors"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} Live Demo`}
                        className="p-1.5 rounded-lg border border-border bg-surface-alt hover:border-accent/50 text-muted hover:text-accent transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {/* More on GitHub */}
        <div className="mt-10 flex justify-center">
          <a
            href="https://github.com/sandyy0007?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border bg-surface hover:bg-surface-elevated hover:border-accent/40 text-sm font-medium text-heading shadow-sm dark:shadow-none active:scale-[0.98] transition-all"
          >
            <FolderGit2 className="w-4 h-4 text-accent" />
            Explore All 47 Repositories on GitHub
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Case Study Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border border-border-strong bg-surface p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-accent-soft text-accent border border-accent/25">
                      {activeProject.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-muted">
                      <Users className="w-3.5 h-3.5" />
                      {activeProject.teamType}
                    </span>
                    <span className="text-xs font-mono text-emerald-700 dark:text-emerald-300">
                      {activeProject.status}
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-display font-bold text-heading">
                    {activeProject.title}
                  </h3>
                  <p className="text-sm text-muted mt-1">{activeProject.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close case study"
                  className="p-2 rounded-lg border border-border bg-surface-alt text-muted hover:text-heading"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 space-y-5 text-sm text-body">
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-accent mb-1.5">
                    Overview
                  </h4>
                  <p className="leading-relaxed">{activeProject.overview}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-border bg-surface-alt p-4">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-heading mb-1.5">
                      Problem Statement
                    </h4>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed">
                      {activeProject.problemStatement}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-surface-alt p-4">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-heading mb-1.5">
                      Proposed Solution
                    </h4>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed">
                      {activeProject.proposedSolution}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-accent mb-2 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Architecture
                  </h4>
                  <ul className="space-y-1.5">
                    {activeProject.architecture.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <span className="text-accent mt-0.5">•</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-accent mb-2">
                    Key Features
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeProject.keyFeatures.map((feat) => (
                      <li
                        key={feat}
                        className="rounded-lg border border-border bg-surface-alt px-3 py-2 text-xs text-body"
                      >
                        {feat}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-accent mb-1.5">
                      My Contribution
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed">
                      {activeProject.myContribution}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-accent mb-1.5">
                      Technical Challenges
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed">
                      {activeProject.challenges}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-accent mb-2">
                    Technology Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {activeProject.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-md text-xs font-mono bg-surface-alt border border-border text-body"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <CustomFieldsDisplay fields={activeProject.customFields} />
              </div>

              <div className="mt-8 pt-4 border-t border-border flex flex-wrap items-center gap-3">
                <a
                  href={activeProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-heading text-background font-medium text-xs sm:text-sm hover:opacity-90 transition-opacity"
                >
                  <Github className="w-4 h-4" />
                  View GitHub Repository
                </a>
                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white font-medium text-xs sm:text-sm hover:opacity-90 transition-opacity"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open Live Demo
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
