"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useAdminToast } from "@/components/admin/AdminShell";
import { CustomFieldsEditor } from "@/components/admin/CustomFieldsEditor";
import { SiteProfileData } from "@/types/cms";

export function ProfileEditor({ mode }: { mode: "profile" | "hero" | "about" }) {
  const { notify } = useAdminToast();
  const [profile, setProfile] = useState<SiteProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/profile");
        const data = await res.json();
        if (data.profile) setProfile(data.profile);
      } catch {
        notify("Failed to load profile", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, [notify]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setProfile(data.profile);
      notify("Saved and published to portfolio");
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

  if (!profile) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
        Profile not seeded yet. Run <code className="text-indigo-300">npm run db:seed</code> to migrate existing data.
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {mode === "profile"
              ? "Profile & Social Links"
              : mode === "hero"
              ? "Hero Section"
              : "About & Engineering Pillars"}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Changes update the live portfolio immediately upon saving.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {mode === "profile" && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Headline Role</label>
              <input
                type="text"
                required
                value={profile.role}
                onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Primary Email</label>
              <input
                type="email"
                required
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Alternate Email</label>
              <input
                type="email"
                value={profile.altEmail || ""}
                onChange={(e) => setProfile({ ...profile, altEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Location</label>
              <input
                type="text"
                required
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Availability</label>
              <input
                type="text"
                required
                value={profile.availability}
                onChange={(e) => setProfile({ ...profile, availability: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Profile Image URL</label>
              <input
                type="text"
                required
                value={profile.profileImage}
                onChange={(e) => setProfile({ ...profile, profileImage: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Resume PDF URL</label>
              <input
                type="text"
                required
                value={profile.resumePdfPath}
                onChange={(e) => setProfile({ ...profile, resumePdfPath: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Tagline (SEO & Schema)</label>
            <textarea
              rows={2}
              required
              value={profile.tagline}
              onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>

          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Social Links</h3>
              <button
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    socialLinks: [
                      ...profile.socialLinks,
                      { name: "", handle: "", url: "https://", verified: true },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs text-indigo-300 hover:text-indigo-200"
              >
                <Plus className="w-3.5 h-3.5" /> Add Link
              </button>
            </div>
            {profile.socialLinks.map((link, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Platform"
                  value={link.name}
                  onChange={(e) => {
                    const next = [...profile.socialLinks];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setProfile({ ...profile, socialLinks: next });
                  }}
                  className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Handle"
                  value={link.handle}
                  onChange={(e) => {
                    const next = [...profile.socialLinks];
                    next[idx] = { ...next[idx], handle: e.target.value };
                    setProfile({ ...profile, socialLinks: next });
                  }}
                  className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={link.url}
                  onChange={(e) => {
                    const next = [...profile.socialLinks];
                    next[idx] = { ...next[idx], url: e.target.value };
                    setProfile({ ...profile, socialLinks: next });
                  }}
                  className="sm:col-span-5 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setProfile({
                      ...profile,
                      socialLinks: profile.socialLinks.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 p-1.5 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="w-3.5 h-3.5 mx-auto" />
                </button>
              </div>
            ))}
          </div>

          <CustomFieldsEditor
            fields={profile.customFields || []}
            onChange={(next) => setProfile({ ...profile, customFields: next })}
          />
        </div>
      )}

      {mode === "hero" && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Hero Display Name (renders &ldquo;I am &#123;name&#125;&rdquo;)
            </label>
            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Hero Background Image URL
            </label>
            <input
              type="text"
              required
              value={profile.profileImage}
              onChange={(e) => setProfile({ ...profile, profileImage: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Typewriter Designations (one per line)
            </label>
            <textarea
              rows={7}
              value={profile.heroDesignations.join("\n")}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  heroDesignations: e.target.value
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono"
            />
          </div>
        </div>
      )}

      {mode === "about" && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div>
            <label className="block text-xs text-slate-300 mb-1">Summary</label>
            <textarea
              rows={3}
              required
              value={profile.aboutSummary}
              onChange={(e) => setProfile({ ...profile, aboutSummary: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Engineering Philosophy</label>
            <textarea
              rows={3}
              required
              value={profile.aboutPhilosophy}
              onChange={(e) => setProfile({ ...profile, aboutPhilosophy: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Problem Solving Approach</label>
            <textarea
              rows={3}
              required
              value={profile.aboutProblemSolving}
              onChange={(e) =>
                setProfile({ ...profile, aboutProblemSolving: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Career Focus & Goals</label>
            <textarea
              rows={2}
              required
              value={profile.aboutGoals}
              onChange={(e) => setProfile({ ...profile, aboutGoals: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>

          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Core Engineering Pillars
              </h3>
              <button
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    engineeringCapabilities: [
                      ...profile.engineeringCapabilities,
                      { title: "", details: [] },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs text-indigo-300 hover:text-indigo-200"
              >
                <Plus className="w-3.5 h-3.5" /> Add Pillar
              </button>
            </div>
            {profile.engineeringCapabilities.map((cap, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Pillar Title"
                    value={cap.title}
                    onChange={(e) => {
                      const next = [...profile.engineeringCapabilities];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setProfile({ ...profile, engineeringCapabilities: next });
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        engineeringCapabilities: profile.engineeringCapabilities.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-600 hover:text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={3}
                  placeholder="Bullet points (one per line)"
                  value={cap.details.join("\n")}
                  onChange={(e) => {
                    const next = [...profile.engineeringCapabilities];
                    next[idx] = {
                      ...next[idx],
                      details: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setProfile({ ...profile, engineeringCapabilities: next });
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
