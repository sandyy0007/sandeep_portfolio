"use client";

import { JOURNEY_TIMELINE } from "@/data/achievements";
import { TimelineEvent } from "@/types";
import { CustomFieldItem } from "@/types/cms";
import { CustomFieldsDisplay } from "@/components/ui/CustomFieldsDisplay";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/ui/Reveal";

export function TimelineSection({
  timeline = JOURNEY_TIMELINE,
}: {
  timeline?: (TimelineEvent & { customFields?: CustomFieldItem[] })[];
}) {
  return (
    <section id="timeline" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Milestones"
            title="Engineering Journey Timeline"
            description="Key academic, internship, research, and product milestones from 2023 to 2026."
          />
        </Reveal>

        <StaggerContainer className="relative pl-6 sm:pl-8 border-l border-border-strong space-y-6">
          {timeline.map((event) => (
            <StaggerItem key={event.id} className="relative">
              <span className="absolute -left-[29px] sm:-left-[37px] top-1.5 w-3 h-3 rounded-full bg-accent ring-4 ring-background" />
              <div className="py-1">
                <div className="flex flex-wrap items-center gap-2.5 mb-1">
                  <span className="text-xs font-mono text-accent">{event.date}</span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono uppercase bg-surface text-muted border border-border">
                    {event.type}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-display font-semibold text-heading">
                  {event.title}
                </h3>
                <p className="text-xs text-muted mt-0.5">{event.subtitle}</p>
                <p className="text-sm text-body mt-1.5 leading-relaxed max-w-3xl">
                  {event.description}
                </p>
                <CustomFieldsDisplay fields={event.customFields} compact />
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
