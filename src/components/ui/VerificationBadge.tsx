import { VerificationStatus } from "@/types";
import { CheckCircle2, Clock, FileWarning } from "lucide-react";

const STATUS_CONFIG: Record<
  VerificationStatus,
  { label: string; className: string; Icon: typeof CheckCircle2 }
> = {
  verified: {
    label: "Verified Evidence",
    className:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-600/25 dark:border-emerald-500/25",
    Icon: CheckCircle2,
  },
  "self-reported": {
    label: "Resume / Self-Reported",
    className:
      "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-600/25 dark:border-amber-500/25",
    Icon: Clock,
  },
  "in-progress": {
    label: "In Progress",
    className:
      "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-600/25 dark:border-sky-500/25",
    Icon: Clock,
  },
  "pending-evidence": {
    label: "Pending Document",
    className:
      "bg-slate-500/10 text-slate-700 dark:text-zinc-300 border-slate-500/25 dark:border-zinc-500/25",
    Icon: FileWarning,
  },
};

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const { label, className, Icon } = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${className}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      {label}
    </span>
  );
}
