"use client";

import { useState } from "react";
import { AlertTriangle, Copy, Download, Lock, ShieldCheck, Upload } from "lucide-react";
import { useAdminToast } from "@/components/admin/AdminShell";

export function SecurityManager() {
  const { notify } = useAdminToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [generatedHash, setGeneratedHash] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setGeneratedHash(null);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Password hash generation failed");

      setGeneratedHash(data.newHash);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      notify("New Argon2id hash generated — update ADMIN_PASSWORD_HASH in Vercel");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Password update failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const copyHash = async () => {
    if (!generatedHash) return;
    await navigator.clipboard.writeText(generatedHash);
    notify("Argon2id hash copied to clipboard");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !confirm(
        "Importing a backup will overwrite content/*.json files on GitHub. Continue?"
      )
    ) {
      e.target.value = "";
      return;
    }
    setImporting(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await fetch("/api/admin/backup/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(json),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");
      notify("Backup committed to GitHub");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Invalid backup file", "error");
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Password &amp; Security</h1>
        <p className="text-sm text-slate-400 mt-1">
          Generate a new Argon2id password hash (Option A) and export or restore your portfolio JSON files.
        </p>
      </div>

      {/* Change Password Card */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5 text-white">
          <Lock className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-semibold">Change Admin Password</h2>
        </div>
        <p className="text-xs text-slate-400">
          Minimum 12 characters with uppercase, lowercase, number, and special character. Because no database is used and your repository is public, password hashes live in environment variables (<code>ADMIN_PASSWORD_HASH</code>).
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Current Password *
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              New Password *
            </label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Confirm New Password *
            </label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving ? "Verifying & Hashing..." : "Generate New Password Hash"}
        </button>

        {generatedHash && (
          <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 space-y-3">
            <div className="flex items-start gap-2.5 text-amber-200 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              <div>
                <p className="font-semibold">
                  Action Required: Password Not Yet Active
                </p>
                <p className="text-amber-200/80 mt-1">
                  Your password is <strong>NOT permanently changed</strong> until you update{" "}
                  <code>ADMIN_PASSWORD_HASH</code> in your environment variables and redeploy. Copy this hash now (it is shown only once):
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <code className="flex-1 p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 break-all select-all">
                {generatedHash}
              </code>
              <button
                type="button"
                onClick={copyHash}
                className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white shrink-0"
                title="Copy hash"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>

            <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1">
              <li>
                Open <strong>Vercel Dashboard → Project → Settings → Environment Variables</strong> (or local <code>.env.local</code>).
              </li>
              <li>
                Update <code>ADMIN_PASSWORD_HASH</code> with the copied Argon2id hash.
              </li>
              <li>
                Trigger a new Vercel deployment (or restart local server). All existing sessions will automatically become invalid.
              </li>
            </ol>
          </div>
        )}
      </form>

      {/* Backup & Export Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-white">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-semibold">Backup &amp; Restore</h2>
        </div>
        <p className="text-xs text-slate-400">
          Download a complete JSON backup of all <code>content/*.json</code> files or restore from a backup into GitHub.
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href="/api/admin/backup/export"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white"
          >
            <Download className="w-4 h-4" />
            Export Portfolio JSON
          </a>

          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950 hover:border-slate-500 text-sm font-medium text-slate-200">
            <Upload className="w-4 h-4" />
            {importing ? "Committing..." : "Import Backup JSON"}
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              disabled={importing}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
