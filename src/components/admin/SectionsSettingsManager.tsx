"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Loader2 } from "lucide-react";
import { useAdminToast } from "@/components/admin/AdminShell";
import { SectionSettingData } from "@/types/cms";

export function SectionsSettingsManager() {
  const { notify } = useAdminToast();
  const [sections, setSections] = useState<SectionSettingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/sections");
      const data = await res.json();
      setSections(data.sections || []);
    } catch {
      notify("Failed to load section settings", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadSections();
  }, [loadSections]);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSections(next.map((s, i) => ({ ...s, displayOrder: i })));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/sections", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sections: sections.map((s, idx) => ({
            id: s.id,
            label: s.label,
            navLabel: s.navLabel || "",
            isVisible: s.isVisible,
            showInNav: s.showInNav,
            displayOrder: idx,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setSections(data.sections || []);
      notify("Navigation & section order updated");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        Loading...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Navigation &amp; Section Settings
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Reorder portfolio sections, toggle section visibility, and control which links appear in the top navigation bar.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Order & Settings"}
        </button>
      </div>

      <div className="space-y-2.5">
        {sections.map((sec, idx) => (
          <div
            key={sec.id}
            className="rounded-xl border border-slate-800 bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Section Name {sec.isCustom && "(Custom)"}
                </label>
                <input
                  type="text"
                  value={sec.label}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setSections(next);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Navbar Label
                </label>
                <input
                  type="text"
                  value={sec.navLabel || ""}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...next[idx], navLabel: e.target.value };
                    setSections(next);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={sec.isVisible}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...next[idx], isVisible: e.target.checked };
                    setSections(next);
                  }}
                />
                Visible
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={sec.showInNav}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...next[idx], showInNav: e.target.checked };
                    setSections(next);
                  }}
                />
                In Navbar
              </label>

              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === sections.length - 1}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
