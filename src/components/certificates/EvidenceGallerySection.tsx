"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  Search,
  X,
} from "lucide-react";
import { EVIDENCE_ITEMS } from "@/data/certifications";
import { EvidenceItem } from "@/types";
import { CustomFieldItem } from "@/types/cms";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import { Reveal } from "@/components/ui/Reveal";

const CATEGORIES = [
  "All",
  "NPTEL",
  "Oracle",
  "Internship",
  "AI & Cloud",
  "Achievement",
  "NSS & Events",
] as const;

export function EvidenceGallerySection({
  items = EVIDENCE_ITEMS,
}: {
  items?: (EvidenceItem & { customFields?: CustomFieldItem[] })[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewItem, setPreviewItem] = useState<EvidenceItem | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const catMatch =
        selectedCategory === "All" || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.issuer.toLowerCase().includes(q) ||
        (item.credentialId && item.credentialId.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [selectedCategory, searchQuery, items]);

  return (
    <section id="evidence" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Credentials & Proof"
            title="Certifications & Evidence Gallery"
            description="Searchable credential ledger of verified NPTEL, Oracle, Google, Cisco, Internship, and Award documents. Preview PDFs/images inline or download originals."
          />
        </Reveal>

        {/* Search & Animated Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    active
                      ? "text-white"
                      : "bg-surface border border-border text-muted hover:text-heading"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="evidence-filter-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-accent z-0"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search certificate, issuer, ID..."
              aria-label="Search certificates"
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-surface border border-border text-sm text-heading placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>
        </div>

        {/* Compact Ledger List */}
        <div className="rounded-2xl border border-border bg-surface divide-y divide-border overflow-hidden shadow-sm dark:shadow-none">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-surface-elevated/60 transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-surface-alt text-accent border border-border">
                    {item.category}
                  </span>
                  <h3 className="text-sm sm:text-base font-display font-semibold text-heading">
                    {item.title}
                  </h3>
                  <VerificationBadge status={item.verificationStatus} />
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                  <span>{item.issuer}</span>
                  <span>·</span>
                  <span className="font-mono">{item.date}</span>
                  {item.scoreOrDetail && (
                    <>
                      <span>·</span>
                      <span className="text-body">{item.scoreOrDetail}</span>
                    </>
                  )}
                  {item.credentialId && (
                    <>
                      <span>·</span>
                      <span className="font-mono text-muted break-all">
                        ID: {item.credentialId}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.documentPath ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-soft text-accent border border-accent/25 text-xs font-medium hover:bg-accent hover:text-white active:scale-95 transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                    <a
                      href={item.documentPath}
                      download
                      aria-label={`Download ${item.title}`}
                      className="p-1.5 rounded-lg border border-border bg-surface-alt text-muted hover:text-heading hover:border-border-strong transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </>
                ) : (
                  <span className="text-[11px] font-mono text-muted flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    PDF pending
                  </span>
                )}

                {item.verificationUrl && (
                  <a
                    href={item.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-600/25 dark:border-emerald-500/25 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                  >
                    Verify
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-sm text-muted border border-dashed border-border rounded-2xl mt-4">
            No matching credentials found for &ldquo;{searchQuery}&rdquo;.
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {previewItem && previewItem.documentPath && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/65 dark:bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPreviewItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl h-[85vh] flex flex-col rounded-2xl border border-border-strong bg-surface overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-accent font-mono">
                    {previewItem.fileType === "image" ? (
                      <ImageIcon className="w-3.5 h-3.5" />
                    ) : (
                      <FileText className="w-3.5 h-3.5" />
                    )}
                    {previewItem.issuer} · {previewItem.date}
                  </div>
                  <h3 className="text-base sm:text-lg font-display font-semibold text-heading truncate">
                    {previewItem.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={previewItem.documentPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface-alt text-xs text-heading hover:border-border-strong"
                  >
                    Open Tab
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={previewItem.documentPath}
                    download
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:opacity-90"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    aria-label="Close preview"
                    className="p-1.5 rounded-lg border border-border bg-surface-alt text-muted hover:text-heading"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 bg-surface-alt overflow-auto flex items-center justify-center p-2">
                {previewItem.fileType === "image" ? (
                  <img
                    src={previewItem.documentPath}
                    alt={previewItem.title}
                    className="max-w-full max-h-full object-contain rounded-lg"
                  />
                ) : (
                  <iframe
                    src={previewItem.documentPath}
                    title={previewItem.title}
                    className="w-full h-full rounded-lg bg-white"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
