"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Copy,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { useAdminToast } from "@/components/admin/AdminShell";

interface MediaAssetItem {
  id: string;
  key: string;
  url: string;
  filename: string;
  category: string;
  sizeBytes: number;
}

export function MediaLibraryManager() {
  const { notify } = useAdminToast();
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [storageConfigured, setStorageConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState("projects");

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      setAssets(data.assets || []);
      setStorageConfigured(Boolean(data.storageConfigured));
    } catch {
      notify("Failed to load media library", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      notify("Asset committed to GitHub");
      await loadAssets();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleReplace = async (id: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch(`/api/admin/media/${id}`, {
        method: "PUT",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Replace failed");
      notify("Asset replaced on GitHub");
      await loadAssets();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Replace failed", "error");
    }
  };

  const handleDelete = async (asset: MediaAssetItem) => {
    if (!confirm(`Delete ${asset.filename} from GitHub repository?`)) return;
    try {
      const res = await fetch(`/api/admin/media/${asset.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      notify("Asset deleted");
      await loadAssets();
    } catch {
      notify("Failed to delete asset", "error");
    }
  };

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    notify("Asset URL copied to clipboard");
  };

  const isPdf = (name: string) => name.toLowerCase().endsWith(".pdf");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Media Library</h1>
          <p className="text-sm text-slate-400 mt-1">
            Upload, preview, replace, and delete portfolio images and PDFs directly in your GitHub repository.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            <option value="projects">Projects</option>
            <option value="profile">Profile</option>
            <option value="logos">Company Logos</option>
            <option value="certificates">Certificates</option>
            <option value="research">Research Docs</option>
            <option value="general">General</option>
          </select>

          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white">
            <Upload className="w-4 h-4" />
            {uploading ? "Uploading..." : "Upload File"}
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleUpload}
              disabled={uploading || !storageConfigured}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {!storageConfigured && (
        <div className="rounded-xl border border-amber-600/40 bg-amber-950/30 p-4 flex items-start gap-3 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
          <div>
            <p className="font-semibold">GitHub Token Not Configured</p>
            <p className="text-amber-200/80 mt-1">
              Set <code>GITHUB_TOKEN</code> in your environment variables to upload and manage media files via GitHub.
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Loading assets...
        </div>
      ) : assets.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-sm text-slate-400">
          No uploaded media assets in <code>public/uploads/</code> yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden flex flex-col"
            >
              <div className="h-40 bg-slate-950 flex items-center justify-center overflow-hidden">
                {isPdf(asset.filename) ? (
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <FileText className="w-10 h-10 text-indigo-400" />
                    <span className="text-xs font-mono">PDF Document</span>
                  </div>
                ) : (
                  <img
                    src={asset.url}
                    alt={asset.filename}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-sm font-medium text-white truncate">
                    {asset.filename}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                    {asset.category} • {(asset.sizeBytes / 1024).toFixed(1)} KB
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset.url)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy URL
                  </button>
                  <label
                    className="cursor-pointer p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                    title="Replace file"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleReplace(asset.id, f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-600 hover:text-white"
                    title="Delete asset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
