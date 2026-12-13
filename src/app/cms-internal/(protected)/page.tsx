"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Download,
  FileBadge,
  FolderGit2,
  Layers,
  Loader2,
  Plus,
} from "lucide-react";
import { adminHref } from "@/lib/admin-path";

interface OverviewData {
  counts: {
    projects: { total: number; published: number };
    experiences: { total: number; published: number };
    certifications: { total: number; published: number };
    achievements: { total: number; published: number };
    research: { total: number; published: number };
    published: number;
    drafts: number;
    customSections: number;
    media: number;
  };
  githubConfigured: boolean;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/overview");
        if (res.ok) {
          setData(await res.json());
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        Loading dashboard...
      </div>
    );
  }

  const c = data?.counts;

  const stats = [
    { label: "Total Projects", value: c?.projects.total ?? 0, icon: FolderGit2, href: "/projects" },
    { label: "Experiences", value: c?.experiences.total ?? 0, icon: Briefcase, href: "/experience" },
    { label: "Certifications", value: c?.certifications.total ?? 0, icon: FileBadge, href: "/certifications" },
    { label: "Achievements", value: c?.achievements.total ?? 0, icon: Award, href: "/achievements" },
    { label: "Research Entries", value: c?.research.total ?? 0, icon: BookOpen, href: "/research" },
    { label: "Custom Sections", value: c?.customSections ?? 0, icon: Layers, href: "/custom-sections" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-sm text-slate-400 mt-1">
            Database-free GitHub CMS — every save commits structured JSON to your repository and refreshes the live site.
          </p>
        </div>
        <a
          href="/api/admin/backup/export"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-slate-900 hover:border-slate-500 text-xs font-medium text-slate-200"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          Download JSON Backup
        </a>
      </div>

      {/* GitHub Connection Banner */}
      {data && (
        <div
          className={`rounded-xl border p-4 flex items-center gap-3 text-xs ${
            data.githubConfigured
              ? "border-emerald-600/30 bg-emerald-950/20 text-emerald-200"
              : "border-amber-600/40 bg-amber-950/30 text-amber-200"
          }`}
        >
          {data.githubConfigured ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                GitHub Content Storage connected (<code>sandyy0007/sandeep_portfolio</code>). Edits commit directly to GitHub.
              </span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <code>GITHUB_TOKEN</code> is not configured. Read mode works from bundled JSON, but saving changes requires <code>GITHUB_TOKEN</code> in environment variables.
              </span>
            </>
          )}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={adminHref(s.href)}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5 hover:border-indigo-500/50 transition-colors flex items-center justify-between"
            >
              <div>
                <p className="text-xs text-slate-400">{s.label}</p>
                <p className="text-3xl font-bold text-white mt-1">{s.value}</p>
              </div>
              <div className="p-3 rounded-xl bg-indigo-600/15 text-indigo-400">
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Published vs Draft + Quick Actions */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
        <h2 className="text-base font-semibold text-white">
          Publication Summary &amp; Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4">
            <p className="text-xs text-emerald-300">Published Items</p>
            <p className="text-2xl font-bold text-white mt-1">
              {c?.published ?? 0}
            </p>
          </div>
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4">
            <p className="text-xs text-amber-300">Draft Items</p>
            <p className="text-2xl font-bold text-white mt-1">
              {c?.drafts ?? 0}
            </p>
          </div>
          <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/25 p-4">
            <p className="text-xs text-indigo-300">Media Files</p>
            <p className="text-2xl font-bold text-white mt-1">
              {c?.media ?? 0}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            href={adminHref("/projects")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
          >
            <Plus className="w-3.5 h-3.5" /> Add Project
          </Link>
          <Link
            href={adminHref("/experience")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200"
          >
            <Plus className="w-3.5 h-3.5" /> Add Experience
          </Link>
          <Link
            href={adminHref("/custom-sections")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200"
          >
            <Plus className="w-3.5 h-3.5" /> New Custom Section
          </Link>
          <Link
            href={adminHref("/media")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200"
          >
            <Plus className="w-3.5 h-3.5" /> Upload Media
          </Link>
        </div>
      </div>
    </div>
  );
}
