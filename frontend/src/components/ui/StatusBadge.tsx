import { cn } from "@/lib/utils";
import type { EventStatus } from "@/types/event";

const STATUS_STYLES: Record<
  EventStatus,
  { bg: string; text: string; dot: string; label: string }
> = {
  PUBLISHED: {
    bg: "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800/70",
    text: "text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
    label: "Published",
  },
  DRAFT: {
    bg: "bg-slate-100 border-slate-200 dark:bg-slate-800/80 dark:border-slate-700",
    text: "text-slate-700 dark:text-slate-200",
    dot: "bg-slate-400",
    label: "Draft",
  },
  CLOSED: {
    bg: "bg-amber-50 border-amber-200 dark:bg-amber-950/60 dark:border-amber-800/70",
    text: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
    label: "Closed",
  },
  CANCELLED: {
    bg: "bg-rose-50 border-rose-200 dark:bg-rose-950/60 dark:border-rose-800/70",
    text: "text-rose-700 dark:text-rose-300",
    dot: "bg-rose-500",
    label: "Cancelled",
  },
};

export function StatusBadge({
  status,
  className,
}: {
  status: EventStatus;
  className?: string;
}) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.DRAFT;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        s.bg,
        s.text,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}
