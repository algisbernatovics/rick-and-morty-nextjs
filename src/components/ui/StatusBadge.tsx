import type { Character } from "@/types";
import { cn } from "@/lib/utils";

type CharacterStatus = Character["status"];

const statusStyles: Record<CharacterStatus, { dot: string; label: string }> = {
  Alive: { dot: "bg-status-alive", label: "Alive" },
  Dead: { dot: "bg-status-dead", label: "Dead" },
  unknown: { dot: "bg-status-unknown", label: "Unknown" },
};

export function StatusBadge({
  status,
  className,
}: {
  status: CharacterStatus;
  className?: string;
}) {
  const styles = statusStyles[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[13px] font-medium text-text-soft",
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", styles.dot)} aria-hidden="true" />
      {styles.label}
    </span>
  );
}
