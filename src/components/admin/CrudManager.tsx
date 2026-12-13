"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { RESOURCE_CONFIGS, ResourceFieldDef } from "@/lib/admin-resource-configs";
import { useAdminToast } from "@/components/admin/AdminShell";
import { CustomFieldsEditor } from "@/components/admin/CustomFieldsEditor";
import { CustomFieldItem, PublishStatusType } from "@/types/cms";

type ItemRecord = Record<string, unknown> & {
  id: string;
  publishStatus: PublishStatusType;
  customFields?: CustomFieldItem[];
};

function buildInitialForm(fields: ResourceFieldDef[]): Record<string, unknown> {
  const obj: Record<string, unknown> = {
    publishStatus: "PUBLISHED",
    customFields: [],
  };
  for (const f of fields) {
    if (f.defaultValue !== undefined) {
      obj[f.name] = f.defaultValue;
    } else if (f.type === "boolean") {
      obj[f.name] = false;
    } else if (f.type === "stringList" || f.type === "skillItems") {
      obj[f.name] = [];
    } else {
      obj[f.name] = "";
    }
  }
  return obj;
}

export function CrudManager({ resourceKey }: { resourceKey: string }) {
  const config = RESOURCE_CONFIGS[resourceKey];
  const { notify } = useAdminToast();

  const [items, setItems] = useState<ItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");

  const [editingItem, setEditingItem] = useState<ItemRecord | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ItemRecord | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/items/${config.model}`);
      if (!res.ok) throw new Error("Failed to load items");
      const data = await res.json();
      setItems(data.items || []);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load", "error");
    } finally {
      setLoading(false);
    }
  }, [config.model, notify]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const statusMatch =
        statusFilter === "ALL" || item.publishStatus === statusFilter;
      const primary = String(item[config.primaryField] || "").toLowerCase();
      const secondary = config.secondaryField
        ? String(item[config.secondaryField] || "").toLowerCase()
        : "";
      const textMatch = !q || primary.includes(q) || secondary.includes(q);
      return statusMatch && textMatch;
    });
  }, [items, search, statusFilter, config.primaryField, config.secondaryField]);

  const openCreate = () => {
    setEditingItem(null);
    setFormState(buildInitialForm(config.fields));
    setIsCreating(true);
  };

  const openEdit = (item: ItemRecord) => {
    setIsCreating(false);
    setEditingItem(item);
    setFormState({
      ...buildInitialForm(config.fields),
      ...item,
      customFields: Array.isArray(item.customFields) ? item.customFields : [],
    });
  };

  const closeModal = () => {
    setIsCreating(false);
    setEditingItem(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingItem
        ? `/api/admin/items/${config.model}/${editingItem.id}`
        : `/api/admin/items/${config.model}`;
      const method = editingItem ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save");
      }

      notify(editingItem ? "Item updated" : "Item created");
      closeModal();
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item: ItemRecord) => {
    const nextStatus: PublishStatusType =
      item.publishStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const res = await fetch(`/api/admin/items/${config.model}/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, publishStatus: nextStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      notify(
        nextStatus === "PUBLISHED" ? "Published to portfolio" : "Moved to drafts"
      );
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const handleDuplicate = async (item: ItemRecord) => {
    try {
      const res = await fetch(
        `/api/admin/items/${config.model}/${item.id}/duplicate`,
        { method: "POST" }
      );
      if (!res.ok) throw new Error("Duplicate failed");
      notify("Duplicated as draft");
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Duplicate failed", "error");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(
        `/api/admin/items/${config.model}/${deleteTarget.id}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Delete failed");
      notify("Item deleted");
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setItems(reordered);

    try {
      const res = await fetch(`/api/admin/items/${config.model}/reorder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((x) => x.id) }),
      });
      if (!res.ok) throw new Error("Reorder failed");
      notify("Order updated");
    } catch {
      notify("Failed to save order", "error");
      await loadItems();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{config.title}</h1>
          <p className="text-sm text-slate-400 mt-1">{config.description}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add {config.title.replace(/s$/, "")}
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${config.title.toLowerCase()}...`}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder:text-slate-500"
          />
        </div>
        <div className="flex gap-1.5">
          {(["ALL", "PUBLISHED", "DRAFT"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                statusFilter === status
                  ? "bg-indigo-600 border-indigo-500 text-white"
                  : "bg-slate-900 border-slate-800 text-slate-300 hover:text-white"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Items List */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Loading...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-10 text-center">
          <p className="text-sm text-slate-400">No items match your filter.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredItems.map((item) => {
            const globalIdx = items.findIndex((x) => x.id === item.id);
            const customCount = Array.isArray(item.customFields)
              ? item.customFields.length
              : 0;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-white truncate">
                      {String(item[config.primaryField] || "")}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                        item.publishStatus === "PUBLISHED"
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {item.publishStatus}
                    </span>
                    {customCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        +{customCount} custom
                      </span>
                    )}
                  </div>
                  {config.secondaryField && Boolean(item[config.secondaryField]) && (
                    <p className="text-xs text-slate-400 truncate">
                      {String(item[config.secondaryField])}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMove(globalIdx, -1)}
                    disabled={globalIdx <= 0}
                    className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(globalIdx, 1)}
                    disabled={globalIdx >= items.length - 1}
                    className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(item)}
                    className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                    title={
                      item.publishStatus === "PUBLISHED" ? "Unpublish" : "Publish"
                    }
                  >
                    {item.publishStatus === "PUBLISHED" ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(item)}
                    className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                    title="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-2 rounded-lg bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600 hover:text-white"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-2 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-600 hover:text-white"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {(isCreating || editingItem) && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                {editingItem ? "Edit Item" : "Create New Item"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Publish Status
                  </label>
                  <select
                    value={String(formState.publishStatus || "PUBLISHED")}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, publishStatus: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="PUBLISHED">PUBLISHED (Visible on Portfolio)</option>
                    <option value="DRAFT">DRAFT (Hidden from Public)</option>
                  </select>
                </div>
              </div>

              {config.fields.map((field) => {
                const val = formState[field.name];
                if (field.type === "boolean") {
                  return (
                    <label
                      key={field.name}
                      className="flex items-center gap-2.5 text-sm text-slate-200 pt-1"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            [field.name]: e.target.checked,
                          }))
                        }
                        className="rounded border-slate-700 bg-slate-950"
                      />
                      {field.label}
                    </label>
                  );
                }

                if (field.type === "stringList") {
                  const textVal = Array.isArray(val) ? val.join("\n") : "";
                  return (
                    <div key={field.name}>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        {field.label}
                      </label>
                      <textarea
                        rows={3}
                        value={textVal}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            [field.name]: e.target.value
                              .split("\n")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }))
                        }
                        placeholder="One entry per line"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono"
                      />
                    </div>
                  );
                }

                if (field.type === "skillItems") {
                  const arr = Array.isArray(val)
                    ? (val as { name: string; level?: string }[])
                    : [];
                  const textVal = arr
                    .map((x) => (x.level ? `${x.name} | ${x.level}` : x.name))
                    .join("\n");
                  return (
                    <div key={field.name}>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        {field.label}
                      </label>
                      <textarea
                        rows={5}
                        value={textVal}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            [field.name]: e.target.value
                              .split("\n")
                              .map((line) => line.trim())
                              .filter(Boolean)
                              .map((line) => {
                                const [name, level] = line.split("|").map((s) => s.trim());
                                return level ? { name, level } : { name };
                              }),
                          }))
                        }
                        placeholder="React.js&#10;Java | Proficient"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono"
                      />
                    </div>
                  );
                }

                if (field.type === "textarea") {
                  return (
                    <div key={field.name}>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        {field.label}
                        {field.required && " *"}
                      </label>
                      <textarea
                        rows={3}
                        required={field.required}
                        value={String(val ?? "")}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, [field.name]: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                      />
                    </div>
                  );
                }

                if (field.type === "select") {
                  return (
                    <div key={field.name}>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        {field.label}
                      </label>
                      <select
                        value={String(val ?? "")}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, [field.name]: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                      >
                        {(field.options || []).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                return (
                  <div key={field.name}>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      {field.label}
                      {field.required && " *"}
                    </label>
                    <input
                      type={field.type === "url" ? "url" : "text"}
                      required={field.required}
                      placeholder={field.placeholder}
                      value={String(val ?? "")}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, [field.name]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                );
              })}

              <CustomFieldsEditor
                fields={
                  Array.isArray(formState.customFields)
                    ? (formState.customFields as CustomFieldItem[])
                    : []
                }
                onChange={(next) =>
                  setFormState((p) => ({ ...p, customFields: next }))
                }
              />

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-sm text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">Confirm Deletion</h3>
            <p className="text-sm text-slate-300">
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-white">
                {String(deleteTarget[config.primaryField] || "this item")}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-sm text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-medium text-white"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
