import Link from "next/link";
import { PROFILE } from "@/data/profile";
import { adminHref } from "@/lib/admin-path";

export function Footer({
  name = PROFILE.name,
  location = PROFILE.location,
}: {
  name?: string;
  location?: string;
}) {
  return (
    <footer className="border-t border-border py-8 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
        <p>
          © {new Date().getFullYear()} {name}. Built with Next.js 15,
          TypeScript, Tailwind CSS &amp; Framer Motion.
        </p>
        <p className="font-mono flex items-center gap-1.5">
          <span>Verified Portfolio · {location}</span>
          <Link
            href={adminHref("/login")}
            aria-label="Manage portfolio"
            className="text-muted/30 hover:text-muted/70 transition-colors select-none px-1"
            title="·"
          >
            ·
          </Link>
        </p>
      </div>
    </footer>
  );
}
