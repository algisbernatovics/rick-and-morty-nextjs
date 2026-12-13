import Link from "next/link";
import type { Episode } from "@/types";
import { formatDate } from "@/lib/utils";

interface EpisodeRowProps {
  episode: Episode;
}

export function EpisodeRow({ episode }: EpisodeRowProps) {
  return (
    <Link
      href={`/episode/${episode.id}/`}
      aria-label={`View ${episode.name} episode guide`}
      className="focus-ring group -mx-2 flex items-baseline gap-3 rounded px-2 py-2.5 transition-colors hover:bg-surface-low"
    >
      <span className="mono w-16 shrink-0 text-xs font-medium text-secondary">{episode.episode}</span>
      <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-text-strong transition-colors group-hover:text-primary">
        {episode.name}
      </span>
      <span className="shrink-0 text-[13px] text-muted-foreground">{formatDate(episode.air_date)}</span>
    </Link>
  );
}
