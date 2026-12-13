import { ExternalLink, FileText } from "lucide-react";
import { CustomFieldItem } from "@/types/cms";

function isSafeUrl(url: string): boolean {
  return (
    url.startsWith("https://") ||
    url.startsWith("http://") ||
    url.startsWith("/")
  );
}

export function CustomFieldsDisplay({
  fields,
  compact = false,
}: {
  fields?: CustomFieldItem[];
  compact?: boolean;
}) {
  const visible = (fields || []).filter(
    (f) => f.showPublic !== false && f.label && f.value !== "" && f.value !== undefined
  );
  if (visible.length === 0) return null;

  return (
    <div
      className={
        compact
          ? "flex flex-wrap gap-2 pt-2"
          : "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-border/60"
      }
    >
      {visible.map((field) => {
        if (field.type === "boolean") {
          return (
            <div key={field.id} className="text-xs text-body">
              <span className="font-mono text-muted">{field.label}: </span>
              <span className="text-heading font-medium">
                {field.value ? "Yes" : "No"}
              </span>
            </div>
          );
        }

        if (field.type === "url" || field.type === "file") {
          const href = String(field.value);
          if (!isSafeUrl(href)) return null;
          return (
            <a
              key={field.id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline"
            >
              {field.type === "file" ? (
                <FileText className="w-3.5 h-3.5" />
              ) : (
                <ExternalLink className="w-3.5 h-3.5" />
              )}
              <span>{field.label}</span>
            </a>
          );
        }

        if (field.type === "image") {
          const src = String(field.value);
          if (!isSafeUrl(src)) return null;
          return (
            <div key={field.id} className="space-y-1">
              <p className="text-[11px] font-mono text-muted">{field.label}</p>
              <img
                src={src}
                alt={field.label}
                className="h-24 w-auto rounded-lg border border-border object-cover"
              />
            </div>
          );
        }

        const displayVal = Array.isArray(field.value)
          ? field.value.join(", ")
          : String(field.value);

        return (
          <div key={field.id} className="text-xs text-body">
            <span className="font-mono text-muted">{field.label}: </span>
            <span className="text-heading">{displayVal}</span>
          </div>
        );
      })}
    </div>
  );
}
