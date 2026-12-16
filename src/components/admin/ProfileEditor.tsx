"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { useAdminToast } from "@/components/admin/AdminShell";
import { CustomFieldsEditor } from "@/components/admin/CustomFieldsEditor";
import { HeroSlideshowImage, SiteProfileData } from "@/types/cms";
import { MAX_MEDIA_SIZE_BYTES } from "@/lib/media-validation";

export function ProfileEditor({ mode }: { mode: "profile" | "hero" | "about" }) {
  const { notify } = useAdminToast();
  const [profile, setProfile] = useState<SiteProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [manualSlideUrl, setManualSlideUrl] = useState("");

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

          {/* Hero Slideshow Images Manager */}
          <div className="pt-4 border-t border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Hero Slideshow Images
                </h3>
                <p className="text-xs text-slate-400">
                  Non-cropping slideshow (5s fade in → 3s hold → 5s fade out). Falls back to Hero Background Image when empty.
                </p>
              </div>
              <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploadProgress || "Upload Images"}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                  disabled={Boolean(uploadProgress)}
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = "";
                    if (files.length === 0) return;

                    setUploadError(null);
                    const allowed = new Set([
                      "image/jpeg",
                      "image/png",
                      "image/webp",
                      "image/gif",
                      "image/svg+xml",
                    ]);

                    const uploadedSlides: HeroSlideshowImage[] = [];
                    for (let i = 0; i < files.length; i++) {
                      const file = files[i];
                      if (!allowed.has(file.type)) {
                        setUploadError(
                          `Unsupported image type for "${file.name}". Allowed: JPEG, PNG, WebP, GIF, SVG.`
                        );
                        continue;
                      }
                      if (file.size <= 0 || file.size > MAX_MEDIA_SIZE_BYTES) {
                        setUploadError(
                          `"${file.name}" exceeds the 10 MB size limit.`
                        );
                        continue;
                      }

                      setUploadProgress(`Uploading ${i + 1}/${files.length}...`);
                      try {
                        const fd = new FormData();
                        fd.append("file", file);
                        fd.append("category", "hero");
                        const res = await fetch("/api/admin/media", {
                          method: "POST",
                          body: fd,
                        });
                        const data = await res.json();
                        if (!res.ok) {
                          throw new Error(data.error || `Failed to upload ${file.name}`);
                        }
                        uploadedSlides.push({
                          id: `hero-slide-${Date.now()}-${i}`,
                          url: data.asset.url,
                          filename: data.asset.filename,
                          enabled: true,
                          order: (profile.heroSlideshowImages?.length || 0) + uploadedSlides.length,
                        });
                      } catch (err) {
                        setUploadError(
                          err instanceof Error ? err.message : "Upload failed"
                        );
                      }
                    }

                    setUploadProgress(null);
                    if (uploadedSlides.length > 0) {
                      setProfile((prev) =>
                        prev
                          ? {
                              ...prev,
                              heroSlideshowImages: [
                                ...(prev.heroSlideshowImages || []),
                                ...uploadedSlides,
                              ].map((img, idx) => ({ ...img, order: idx })),
                            }
                          : prev
                      );
                      notify(
                        `Uploaded ${uploadedSlides.length} image(s). Click Save Changes to publish.`
                      );
                    }
                  }}
                />
              </label>
            </div>

            {uploadError && (
              <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-800 rounded-lg px-3 py-2">
                {uploadError}
              </p>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={manualSlideUrl}
                onChange={(e) => setManualSlideUrl(e.target.value)}
                placeholder="Or paste image URL (e.g. /uploads/hero/sandy1.png or https://...)"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = manualSlideUrl.trim();
                  if (!trimmed) return;
                  if (
                    !trimmed.startsWith("/") &&
                    !trimmed.startsWith("https://") &&
                    !trimmed.startsWith("http://")
                  ) {
                    setUploadError("URL must start with /, https://, or http://");
                    return;
                  }
                  setUploadError(null);
                  const filename = trimmed.split("/").pop() || "hero-image";
                  const current = profile.heroSlideshowImages || [];
                  setProfile({
                    ...profile,
                    heroSlideshowImages: [
                      ...current,
                      {
                        id: `hero-slide-${Date.now()}`,
                        url: trimmed,
                        filename,
                        enabled: true,
                        order: current.length,
                      },
                    ],
                  });
                  setManualSlideUrl("");
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Add URL
              </button>
            </div>

            {(profile.heroSlideshowImages || []).length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2">
                No slideshow images configured. Hero falls back to the Hero Background Image above.
              </p>
            ) : (
              <div className="space-y-2.5">
                {(profile.heroSlideshowImages || []).map((slide, idx, arr) => (
                  <div
                    key={slide.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-20 h-14 rounded-lg bg-black border border-slate-800 overflow-hidden flex items-center justify-center shrink-0">
                        <img
                          src={slide.url}
                          alt={slide.filename}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">
                          #{idx + 1} · {slide.filename}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 truncate max-w-xs sm:max-w-sm">
                          {slide.url}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 mr-1">
                        <input
                          type="checkbox"
                          checked={slide.enabled}
                          onChange={(e) => {
                            const next = [...arr];
                            next[idx] = { ...next[idx], enabled: e.target.checked };
                            setProfile({ ...profile, heroSlideshowImages: next });
                          }}
                        />
                        Enabled
                      </label>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const next = [...arr];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          setProfile({
                            ...profile,
                            heroSlideshowImages: next.map((x, i) => ({ ...x, order: i })),
                          });
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === arr.length - 1}
                        onClick={() => {
                          const next = [...arr];
                          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                          setProfile({
                            ...profile,
                            heroSlideshowImages: next.map((x, i) => ({ ...x, order: i })),
                          });
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = arr
                            .filter((_, i) => i !== idx)
                            .map((x, i) => ({ ...x, order: i }));
                          setProfile({ ...profile, heroSlideshowImages: next });
                        }}
                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-600 hover:text-white"
                        title="Remove image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
