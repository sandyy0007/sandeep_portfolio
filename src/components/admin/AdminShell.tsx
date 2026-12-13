"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  FileBadge,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Settings2,
  Sparkles,
  Terminal,
  User,
  UserCheck,
  X,
  AlertCircle,
} from "lucide-react";
import { adminHref } from "@/lib/admin-path";

interface Toast {
  id: string;
  type: "success" | "error";
  message: string;
}

interface AdminToastContextValue {
  notify: (message: string, type?: "success" | "error") => void;
}

const AdminToastContext = createContext<AdminToastContextValue>({
  notify: () => {},
});

export function useAdminToast() {
  return useContext(AdminToastContext);
}

const SIDEBAR_ITEMS = [
  { label: "Dashboard", path: "", icon: LayoutDashboard },
  { label: "Profile", path: "/profile", icon: User },
  { label: "Hero", path: "/hero", icon: Sparkles },
  { label: "About", path: "/about", icon: UserCheck },
  { label: "Skills", path: "/skills", icon: Code2 },
  { label: "Projects", path: "/projects", icon: FolderGit2 },
  { label: "Experience", path: "/experience", icon: Briefcase },
  { label: "Education", path: "/education", icon: GraduationCap },
  { label: "Certifications", path: "/certifications", icon: FileBadge },
  { label: "Achievements", path: "/achievements", icon: Award },
  { label: "Research", path: "/research", icon: BookOpen },
  { label: "Coding Profiles", path: "/coding-profiles", icon: Terminal },
  { label: "Timeline", path: "/timeline", icon: Clock },
  { label: "Custom Sections", path: "/custom-sections", icon: Layers },
  { label: "Media Library", path: "/media", icon: ImageIcon },
  { label: "Navigation & Section Settings", path: "/sections", icon: Settings2 },
  { label: "Password & Security", path: "/security", icon: Lock },
];

export function AdminShell({
  user,
  children,
}: {
  user: { id: string; email: string; username: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loggingOut, setLoggingOut] = useState(false);

  const notify = useCallback(
    (message: string, type: "success" | "error" = "success") => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace(adminHref("/login"));
      router.refresh();
    } catch {
      notify("Failed to log out", "error");
      setLoggingOut(false);
    }
  };

  const isActive = (itemPath: string) => {
    const full = adminHref(itemPath);
    if (itemPath === "") {
      return pathname === full || pathname === "/cms-internal";
    }
    return pathname === full || pathname.startsWith(`/cms-internal${itemPath}`);
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-indigo-400">
            Portfolio CMS
          </p>
          <p className="text-sm font-semibold text-white truncate mt-0.5">
            {user.username}
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          title="View Public Portfolio"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.label}
              href={adminHref(item.path)}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 transition-colors disabled:opacity-50"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <AdminToastContext.Provider value={{ notify }}>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 bg-slate-900 border-r border-slate-800 sticky top-0 h-screen">
          {navContent}
        </aside>

        {/* Mobile Header + Drawer */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="lg:hidden sticky top-0 z-30 bg-slate-900 border-b border-slate-800 px-4 h-14 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Portfolio CMS</span>
            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              className="p-2 rounded-lg bg-slate-800 text-slate-200"
              aria-label="Toggle admin menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </header>

          {mobileOpen && (
            <div className="lg:hidden fixed inset-0 z-40 flex">
              <div className="w-64 bg-slate-900 border-r border-slate-800 h-full">
                {navContent}
              </div>
              <div
                className="flex-1 bg-black/60"
                onClick={() => setMobileOpen(false)}
              />
            </div>
          )}

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>

        {/* Toast Notifications */}
        <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-xs font-medium ${
                toast.type === "error"
                  ? "bg-rose-950/95 border-rose-700 text-rose-100"
                  : "bg-emerald-950/95 border-emerald-700 text-emerald-100"
              }`}
            >
              {toast.type === "error" ? (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              )}
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      </div>
    </AdminToastContext.Provider>
  );
}
