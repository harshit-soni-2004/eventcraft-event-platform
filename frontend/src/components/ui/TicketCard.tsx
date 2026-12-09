import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TicketCardProps {
  top: ReactNode;
  bottom?: ReactNode;
  className?: string;
  notchBgClass?: string;
}

export function TicketCard({
  top,
  bottom,
  className,
  notchBgClass = "bg-background",
}: TicketCardProps) {
  return (
    <div
      className={cn(
        "relative rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-all",
        className
      )}
    >
      <div className="p-5">{top}</div>

      {bottom !== undefined && (
        <>
          <div className="relative flex items-center">
            <span
              className={cn(
                "absolute -left-2.5 h-5 w-5 rounded-full border-r border-border",
                notchBgClass
              )}
              aria-hidden="true"
            />
            <div className="w-full border-t border-dashed border-border mx-4" />
            <span
              className={cn(
                "absolute -right-2.5 h-5 w-5 rounded-full border-l border-border",
                notchBgClass
              )}
              aria-hidden="true"
            />
          </div>
          <div className="px-5 py-3.5">{bottom}</div>
        </>
      )}
    </div>
  );
}
