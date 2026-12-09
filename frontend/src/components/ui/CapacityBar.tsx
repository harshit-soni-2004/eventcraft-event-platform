import { cn } from "@/lib/utils";

interface CapacityBarProps {
  registered: number;
  max: number | null;
  className?: string;
}

export function CapacityBar({ registered, max, className }: CapacityBarProps) {
  const hasMax = max != null && max > 0;
  const pct = hasMax ? Math.min(100, Math.round((registered / max) * 100)) : 0;

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {registered} {registered === 1 ? "seat" : "seats"} filled
        </span>
        <span className="font-medium text-slate-700">
          {hasMax ? `${registered} / ${max}` : "Unlimited"}
        </span>
      </div>
      {hasMax && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              pct >= 95
                ? "bg-rose-500"
                : pct >= 75
                  ? "bg-amber-500"
                  : "bg-gradient-to-r from-indigo-500 to-violet-500"
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}
