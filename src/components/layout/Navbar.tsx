"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Home,
  User,
  FolderGit2,
  Briefcase,
  Award,
  BookOpen,
  Code2,
  Mail,
  Menu,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const DEFAULT_NAV_ITEMS = [
  { label: "Home", href: "#home", icon: Home },
  { label: "About", href: "#about", icon: User },
  { label: "Technical Skills", href: "#skills", icon: Code2 },
  { label: "Projects", href: "#projects", icon: FolderGit2 },
  { label: "Experience", href: "#experience", icon: Briefcase },
  { label: "Certifications", href: "#evidence", icon: Award },
  { label: "Research & Publications", href: "#research", icon: BookOpen },
  { label: "Contact", href: "#contact", icon: Mail },
];

const ICON_MAP: Record<string, typeof Home> = {
  "#home": Home,
  "#about": User,
  "#skills": Code2,
  "#projects": FolderGit2,
  "#experience": Briefcase,
  "#evidence": Award,
  "#research": BookOpen,
  "#contact": Mail,
};

export function Navbar({
  brandName = "Sandeep",
  navLinks,
}: {
  brandName?: string;
  navLinks?: { label: string; href: string }[];
}) {
  const NAV_ITEMS =
    navLinks && navLinks.length > 0
      ? navLinks.map((n) => ({
          label: n.label,
          href: n.href,
          icon: ICON_MAP[n.href] || Code2,
        }))
      : DEFAULT_NAV_ITEMS;

  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.href.replace("#", ""));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Desktop Floating Glass Pill Nav */}
      <header className="fixed top-4 left-0 right-0 z-50 hidden md:flex justify-center px-4 pointer-events-none">
        <nav
          aria-label="Primary navigation"
          style={{ backgroundColor: "var(--nav-bg)" }}
          className={`pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-full border transition-all duration-300 backdrop-blur-xl ${
            scrolled
              ? "border-border-strong shadow-xl shadow-black/10 dark:shadow-black/60"
              : "border-border shadow-sm shadow-black/5 dark:shadow-none"
          }`}
        >
          <a
            href="#home"
            className="px-3 py-1.5 text-sm font-display font-semibold tracking-tight text-heading mr-1 hover:text-accent transition-colors"
          >
            {brandName}<span className="text-accent">.</span>
          </a>
          <ul className="flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.href.replace("#", "");
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      isActive ? "text-heading" : "text-muted hover:text-heading"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-surface-elevated border border-border-strong z-0"
                      />
                    )}
                    {isActive && (
                      <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-accent-lime" />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="pl-1.5 ml-1 border-l border-border">
            <ThemeToggle />
          </div>
        </nav>
      </header>

      {/* Mobile Top Bar + Drawer */}
      <header
        style={{ backgroundColor: "var(--nav-bg)" }}
        className="fixed top-0 left-0 right-0 z-50 md:hidden backdrop-blur-xl border-b border-border"
      >
        <div className="flex items-center justify-between px-4 h-14">
          <a href="#home" className="font-display font-semibold text-base text-heading">
            {brandName}<span className="text-accent">.</span>
          </a>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="p-2 rounded-lg border border-border bg-surface text-heading active:scale-95 transition-transform"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="px-4 pb-4 pt-2 border-t border-border bg-surface">
            <ul className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeId === item.href.replace("#", "");
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm border transition-colors ${
                        isActive
                          ? "bg-accent-soft border-accent/40 text-heading font-medium"
                          : "bg-surface-alt border-border text-muted hover:text-heading"
                      }`}
                    >
                      <Icon className="w-4 h-4 text-accent" />
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
