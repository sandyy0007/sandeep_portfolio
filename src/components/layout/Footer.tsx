import { PROFILE } from "@/data/profile";

export function Footer() {
  return (
    <footer className="border-t border-border py-8 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
        <p>
          © {new Date().getFullYear()} {PROFILE.name}. Built with Next.js 15,
          TypeScript, Tailwind CSS &amp; Framer Motion.
        </p>
        <p className="font-mono">
          Verified Portfolio · {PROFILE.location}
        </p>
      </div>
    </footer>
  );
}
