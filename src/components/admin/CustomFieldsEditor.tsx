"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { CustomFieldItem, CustomFieldType } from "@/types/cms";

const FIELD_TYPE_OPTIONS: { value: CustomFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "long_text", label: "Long Text" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "url", label: "URL" },
  { value: "boolean", label: "Boolean / Toggle" },
  { value: "select", label: "Select / Dropdown" },
  { value: "multi_select", label: "Multi-Select" },
  { value: "image", label: "Image URL" },
  { value: "file", label: "File Attachment URL" },
];

export function CustomFieldsEditor({
  fields,
  onChange,
}: {
  fields: CustomFieldItem[];
  onChange: (next: CustomFieldItem[]) => void;
}) {
  const addField = () => {
    onChange([
      ...fields,
      {
        id: `cf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: "",
        type: "text",
        value: "",
        options: [],
        showPublic: true,
      },
    ]);
  };

  const updateField = (index: number, patch: Partial<CustomFieldItem>) => {
    const next = [...fields];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const removeField = (index: number) => {
    onChange(fields.filter((_, i) => i !== index));
  };

  const moveField = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-3 border border-slate-800 rounded-xl p-4 bg-slate-950/60">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-white">Dynamic Custom Fields</h4>
          <p className="text-xs text-slate-400">
            Add extra attributes (e.g. Client Name, Team Size, Architecture, Links).
          </p>
        </div>
        <button
          type="button"
          onClick={addField}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Custom Field
        </button>
      </div>

      {fields.length === 0 ? (
        <p className="text-xs text-slate-500 italic py-2">
          No custom fields added yet.
        </p>
      ) : (
        <div className="space-y-3">
          {fields.map((field, idx) => (
            <div
              key={field.id}
              className="rounded-lg border border-slate-800 bg-slate-900 p-3 space-y-2.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-5">
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Field Label
                  </label>
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => updateField(idx, { label: e.target.value })}
                    placeholder="e.g. Client Name"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Field Type
                  </label>
                  <select
                    value={field.type}
                    onChange={(e) => {
                      const nextType = e.target.value as CustomFieldType;
                      let nextVal: CustomFieldItem["value"] = "";
                      if (nextType === "boolean") nextVal = false;
                      else if (nextType === "number") nextVal = 0;
                      else if (nextType === "multi_select") nextVal = [];
                      updateField(idx, { type: nextType, value: nextVal });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    {FIELD_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3 flex items-end justify-end gap-1 pt-4">
                  <button
                    type="button"
                    onClick={() => moveField(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveField(idx, 1)}
                    disabled={idx === fields.length - 1}
                    className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeField(idx)}
                    className="p-1.5 rounded bg-rose-950/60 text-rose-300 hover:bg-rose-900"
                    title="Remove field"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {(field.type === "select" || field.type === "multi_select") && (
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={(field.options || []).join(", ")}
                    onChange={(e) =>
                      updateField(idx, {
                        options: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Option A, Option B, Option C"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-9">
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Value
                  </label>
                  {field.type === "long_text" ? (
                    <textarea
                      rows={2}
                      value={String(field.value ?? "")}
                      onChange={(e) => updateField(idx, { value: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                  ) : field.type === "boolean" ? (
                    <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                      <input
                        type="checkbox"
                        checked={Boolean(field.value)}
                        onChange={(e) => updateField(idx, { value: e.target.checked })}
                        className="rounded border-slate-700 bg-slate-950"
                      />
                      Enabled / True
                    </label>
                  ) : field.type === "select" ? (
                    <select
                      value={String(field.value ?? "")}
                      onChange={(e) => updateField(idx, { value: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                    >
                      <option value="">Select...</option>
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "multi_select" ? (
                    <div className="flex flex-wrap gap-2">
                      {(field.options || []).map((opt) => {
                        const arr = Array.isArray(field.value) ? field.value : [];
                        const checked = arr.includes(opt);
                        return (
                          <label
                            key={opt}
                            className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs text-slate-200"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const nextArr = e.target.checked
                                  ? [...arr, opt]
                                  : arr.filter((x) => x !== opt);
                                updateField(idx, { value: nextArr });
                              }}
                            />
                            {opt}
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <input
                      type={
                        field.type === "number"
                          ? "number"
                          : field.type === "date"
                          ? "date"
                          : field.type === "url" || field.type === "image" || field.type === "file"
                          ? "url"
                          : "text"
                      }
                      value={String(field.value ?? "")}
                      onChange={(e) =>
                        updateField(idx, {
                          value:
                            field.type === "number"
                              ? Number(e.target.value)
                              : e.target.value,
                        })
                      }
                      placeholder={
                        field.type === "image" || field.type === "file"
                          ? "Paste URL from Media Library"
                          : "Enter value"
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                  )}
                </div>

                <div className="sm:col-span-3 pt-4">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={field.showPublic !== false}
                      onChange={(e) =>
                        updateField(idx, { showPublic: e.target.checked })
                      }
                      className="rounded border-slate-700 bg-slate-950"
                    />
                    Show publicly
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
