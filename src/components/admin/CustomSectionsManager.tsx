"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useAdminToast } from "@/components/admin/AdminShell";
import { CustomFieldsEditor } from "@/components/admin/CustomFieldsEditor";
import {
  CustomFieldItem,
  CustomFieldType,
  CustomSectionData,
  CustomSectionEntryData,
  CustomSectionFieldDef,
  PublishStatusType,
} from "@/types/cms";

const FIELD_TYPES: CustomFieldType[] = [
  "text",
  "long_text",
  "number",
  "date",
  "url",
  "boolean",
  "select",
  "multi_select",
  "image",
  "file",
];

export function CustomSectionsManager() {
  const { notify } = useAdminToast();
  const [sections, setSections] = useState<CustomSectionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  const [sectionModal, setSectionModal] = useState<Partial<CustomSectionData> | null>(
    null
  );
  const [entryModal, setEntryModal] = useState<Partial<CustomSectionEntryData> | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  const loadSections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/items/custom-sections");
      const data = await res.json();
      const list: CustomSectionData[] = data.items || [];
      setSections(list);
      if (!activeSectionId && list.length > 0) {
        setActiveSectionId(list[0].id);
      }
    } catch {
      notify("Failed to load custom sections", "error");
    } finally {
      setLoading(false);
    }
  }, [activeSectionId, notify]);

  useEffect(() => {
    loadSections();
  }, [loadSections]);

  const activeSection = sections.find((s) => s.id === activeSectionId) || null;

  const saveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionModal) return;
    setSaving(true);
    try {
      const isEdit = Boolean(sectionModal.id);
      const url = isEdit
        ? `/api/admin/items/custom-sections/${sectionModal.id}`
        : "/api/admin/items/custom-sections";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sectionModal),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save section");
      notify(isEdit ? "Section updated" : "Custom section created");
      setSectionModal(null);
      await loadSections();
      if (data.item?.id) setActiveSectionId(data.item.id);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const deleteSection = async (sec: CustomSectionData) => {
    if (!confirm(`Delete section "${sec.title}" and all its entries?`)) return;
    try {
      const res = await fetch(`/api/admin/items/custom-sections/${sec.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      notify("Section deleted");
      setActiveSectionId(null);
      await loadSections();
    } catch {
      notify("Failed to delete section", "error");
    }
  };

  const toggleSectionPublish = async (sec: CustomSectionData) => {
    const nextStatus: PublishStatusType =
      sec.publishStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/admin/items/custom-sections/${sec.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...sec, publishStatus: nextStatus }),
    });
    if (res.ok) {
      notify(nextStatus === "PUBLISHED" ? "Section published" : "Section hidden");
      await loadSections();
    }
  };

  const saveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryModal || !activeSection) return;
    setSaving(true);
    try {
      const isEdit = Boolean(entryModal.id);
      const url = isEdit
        ? `/api/admin/items/custom-entries/${entryModal.id}`
        : "/api/admin/items/custom-entries";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...entryModal,
          sectionId: activeSection.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save entry");
      notify(isEdit ? "Entry updated" : "Entry added");
      setEntryModal(null);
      await loadSections();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const deleteEntry = async (entryId: string) => {
    if (!confirm("Delete this entry?")) return;
    const res = await fetch(`/api/admin/items/custom-entries/${entryId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Entry deleted");
      await loadSections();
    }
  };

  const moveEntry = async (idx: number, dir: -1 | 1) => {
    if (!activeSection) return;
    const entries = [...activeSection.entries];
    const target = idx + dir;
    if (target < 0 || target >= entries.length) return;
    [entries[idx], entries[target]] = [entries[target], entries[idx]];
    const res = await fetch("/api/admin/items/custom-entries/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: entries.map((e) => e.id) }),
    });
    if (res.ok) {
      notify("Entries reordered");
      await loadSections();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Custom Sections</h1>
          <p className="text-sm text-slate-400 mt-1">
            Create new portfolio sections (e.g. Open Source, Hackathons, Volunteering, Leadership) with custom schemas and layouts.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setSectionModal({
              title: "",
              eyebrow: "",
              description: "",
              layout: "cards",
              fieldDefinitions: [],
              publishStatus: "DRAFT",
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Custom Section
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Loading...
        </div>
      ) : sections.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center space-y-2">
          <p className="text-sm text-slate-300">No custom sections yet.</p>
          <p className="text-xs text-slate-500">
            Click &ldquo;New Custom Section&rdquo; to add a reusable section to your portfolio.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Sections List */}
          <div className="lg:col-span-4 space-y-2">
            {sections.map((sec) => (
              <div
                key={sec.id}
                onClick={() => setActiveSectionId(sec.id)}
                className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                  sec.id === activeSectionId
                    ? "border-indigo-500 bg-indigo-950/30"
                    : "border-slate-800 bg-slate-900 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white truncate">
                    {sec.title}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                      sec.publishStatus === "PUBLISHED"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {sec.publishStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Layout: {sec.layout} • {sec.entries.length} entries
                </p>
                <div className="flex gap-1.5 mt-3" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => toggleSectionPublish(sec)}
                    className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
                    title={sec.publishStatus === "PUBLISHED" ? "Hide" : "Publish"}
                  >
                    {sec.publishStatus === "PUBLISHED" ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSectionModal(sec)}
                    className="p-1.5 rounded bg-slate-800 text-indigo-300 hover:text-white"
                    title="Edit Section"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSection(sec)}
                    className="p-1.5 rounded bg-slate-800 text-rose-300 hover:text-white"
                    title="Delete Section"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Entries for Active Section */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
            {activeSection ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      {activeSection.title} — Entries
                    </h2>
                    {activeSection.description && (
                      <p className="text-xs text-slate-400 mt-0.5">
                        {activeSection.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEntryModal({
                        sectionId: activeSection.id,
                        title: "",
                        subtitle: "",
                        description: "",
                        values: {},
                        customFields: [],
                        publishStatus: "PUBLISHED",
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Entry
                  </button>
                </div>

                {activeSection.entries.length === 0 ? (
                  <p className="text-sm text-slate-400 py-8 text-center">
                    No entries in this section yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {activeSection.entries.map((entry, idx) => (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-white truncate">
                              {entry.title}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                                entry.publishStatus === "PUBLISHED"
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : "bg-amber-500/15 text-amber-300"
                              }`}
                            >
                              {entry.publishStatus}
                            </span>
                          </div>
                          {entry.subtitle && (
                            <p className="text-xs text-slate-400 truncate">
                              {entry.subtitle}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveEntry(idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 rounded bg-slate-800 text-slate-300 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveEntry(idx, 1)}
                            disabled={idx === activeSection.entries.length - 1}
                            className="p-1.5 rounded bg-slate-800 text-slate-300 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEntryModal(entry)}
                            className="p-1.5 rounded bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600 hover:text-white"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEntry(entry.id)}
                            className="p-1.5 rounded bg-rose-500/15 text-rose-300 hover:bg-rose-600 hover:text-white"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* Section Builder Modal */}
      {sectionModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                {sectionModal.id ? "Edit Custom Section" : "Create Custom Section"}
              </h2>
              <button
                type="button"
                onClick={() => setSectionModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveSection} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Section Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={sectionModal.title || ""}
                    onChange={(e) =>
                      setSectionModal({ ...sectionModal, title: e.target.value })
                    }
                    placeholder="e.g. Open Source Contributions"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Eyebrow Label
                  </label>
                  <input
                    type="text"
                    value={sectionModal.eyebrow || ""}
                    onChange={(e) =>
                      setSectionModal({ ...sectionModal, eyebrow: e.target.value })
                    }
                    placeholder="e.g. Community"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Layout</label>
                  <select
                    value={sectionModal.layout || "cards"}
                    onChange={(e) =>
                      setSectionModal({
                        ...sectionModal,
                        layout: e.target.value as "cards" | "list" | "grid",
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="cards">Cards (2-Column)</option>
                    <option value="grid">Grid (3-Column)</option>
                    <option value="list">Editorial List</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Status</label>
                  <select
                    value={sectionModal.publishStatus || "DRAFT"}
                    onChange={(e) =>
                      setSectionModal({
                        ...sectionModal,
                        publishStatus: e.target.value as PublishStatusType,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={sectionModal.description || ""}
                  onChange={(e) =>
                    setSectionModal({ ...sectionModal, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
              </div>

              {/* Section Schema Field Definitions */}
              <div className="space-y-2 border border-slate-800 rounded-xl p-4 bg-slate-950/60">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-white">
                    Section Entry Fields
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const defs = [...(sectionModal.fieldDefinitions || [])];
                      defs.push({
                        id: `fd-${Date.now()}`,
                        key: `field_${defs.length + 1}`,
                        label: "",
                        type: "text",
                        required: false,
                      });
                      setSectionModal({ ...sectionModal, fieldDefinitions: defs });
                    }}
                    className="inline-flex items-center gap-1 text-xs text-indigo-300"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Field
                  </button>
                </div>
                {(sectionModal.fieldDefinitions || []).map(
                  (def: CustomSectionFieldDef, idx: number) => (
                    <div key={def.id} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Label (e.g. Repo URL)"
                        value={def.label}
                        onChange={(e) => {
                          const defs = [...(sectionModal.fieldDefinitions || [])];
                          const label = e.target.value;
                          defs[idx] = {
                            ...defs[idx],
                            label,
                            key:
                              label
                                .toLowerCase()
                                .replace(/[^a-z0-9]+/g, "_")
                                .replace(/(^_|_$)/g, "") || defs[idx].key,
                          };
                          setSectionModal({ ...sectionModal, fieldDefinitions: defs });
                        }}
                        className="col-span-6 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                      <select
                        value={def.type}
                        onChange={(e) => {
                          const defs = [...(sectionModal.fieldDefinitions || [])];
                          defs[idx] = {
                            ...defs[idx],
                            type: e.target.value as CustomFieldType,
                          };
                          setSectionModal({ ...sectionModal, fieldDefinitions: defs });
                        }}
                        className="col-span-4 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      >
                        {FIELD_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const defs = (sectionModal.fieldDefinitions || []).filter(
                            (_, i) => i !== idx
                          );
                          setSectionModal({ ...sectionModal, fieldDefinitions: defs });
                        }}
                        className="col-span-2 p-1.5 rounded-lg bg-rose-500/15 text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5 mx-auto" />
                      </button>
                    </div>
                  )
                )}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSectionModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white"
                >
                  {saving ? "Saving..." : "Save Section"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Entry Modal */}
      {entryModal && activeSection && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                {entryModal.id ? "Edit Entry" : "Add Entry"}
              </h2>
              <button
                type="button"
                onClick={() => setEntryModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveEntry} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Status</label>
                <select
                  value={entryModal.publishStatus || "PUBLISHED"}
                  onChange={(e) =>
                    setEntryModal({
                      ...entryModal,
                      publishStatus: e.target.value as PublishStatusType,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                >
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="DRAFT">DRAFT</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={entryModal.title || ""}
                  onChange={(e) =>
                    setEntryModal({ ...entryModal, title: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={entryModal.subtitle || ""}
                  onChange={(e) =>
                    setEntryModal({ ...entryModal, subtitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={entryModal.description || ""}
                  onChange={(e) =>
                    setEntryModal({ ...entryModal, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                />
              </div>

              {(activeSection.fieldDefinitions || []).map((def) => (
                <div key={def.id}>
                  <label className="block text-xs text-slate-300 mb-1">
                    {def.label}
                  </label>
                  <input
                    type={def.type === "number" ? "number" : def.type === "date" ? "date" : "text"}
                    value={String((entryModal.values || {})[def.key] ?? "")}
                    onChange={(e) =>
                      setEntryModal({
                        ...entryModal,
                        values: {
                          ...(entryModal.values || {}),
                          [def.key]:
                            def.type === "number"
                              ? Number(e.target.value)
                              : e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
              ))}

              <CustomFieldsEditor
                fields={(entryModal.customFields as CustomFieldItem[]) || []}
                onChange={(next) =>
                  setEntryModal({ ...entryModal, customFields: next })
                }
              />

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEntryModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white"
                >
                  {saving ? "Saving..." : "Save Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
