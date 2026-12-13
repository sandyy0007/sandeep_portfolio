"use client";

import { CustomSectionData } from "@/types/cms";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/ui/Reveal";
import { CustomFieldsDisplay } from "@/components/ui/CustomFieldsDisplay";

export function CustomSectionRenderer({
  section,
}: {
  section: CustomSectionData;
}) {
  if (section.entries.length === 0) return null;

  const gridClass =
    section.layout === "grid"
      ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      : section.layout === "list"
      ? "divide-y divide-border border-y border-border"
      : "grid grid-cols-1 md:grid-cols-2 gap-5";

  return (
    <section
      id={`custom-${section.slug}`}
      className="py-16 md:py-24 border-t border-border"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow={section.eyebrow || "Section"}
            title={section.title}
            description={section.description || ""}
          />
        </Reveal>

        <StaggerContainer className={gridClass}>
          {section.entries.map((entry) => (
            <StaggerItem key={entry.id}>
              <article
                className={
                  section.layout === "list"
                    ? "py-6 space-y-2"
                    : "h-full rounded-2xl card-linear p-6 flex flex-col justify-between space-y-3"
                }
              >
                <div className="space-y-2">
                  <h3 className="text-lg font-display font-semibold text-heading">
                    {entry.title}
                  </h3>
                  {entry.subtitle && (
                    <p className="text-xs font-mono text-accent">{entry.subtitle}</p>
                  )}
                  {entry.description && (
                    <p className="text-sm text-body leading-relaxed">
                      {entry.description}
                    </p>
                  )}

                  {section.fieldDefinitions.length > 0 && (
                    <div className="pt-2 space-y-1">
                      {section.fieldDefinitions.map((def) => {
                        const val = entry.values?.[def.key];
                        if (val === undefined || val === "") return null;
                        return (
                          <div key={def.id} className="text-xs text-body">
                            <span className="font-mono text-muted">{def.label}: </span>
                            <span className="text-heading">
                              {Array.isArray(val) ? val.join(", ") : String(val)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <CustomFieldsDisplay fields={entry.customFields} compact />
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
