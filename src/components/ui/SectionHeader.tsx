import React from "react";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeader({ eyebrow, title, description }: SectionHeaderProps) {
  return (
    <div className="mb-10 max-w-3xl">
      <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-accent mb-2 shiny-text">
        {eyebrow}
      </p>
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-semibold tracking-tight text-heading">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
