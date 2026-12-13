import Link from "next/link";
import type { Episode } from "@/types";
import { formatDate } from "@/lib/utils";

interface EpisodeCardProps {
  episode: Episode;
}

export function EpisodeCard({ episode }: EpisodeCardProps) {
  return (
    <Link
      href={`/episode/${episode.id}/`}
      aria-label={`View ${episode.name} episode guide`}
      data-testid="episode-card"
      className="panel panel-interactive focus-ring group flex flex-col justify-between gap-3 p-4"
    >
      <span className="mono text-[13px] font-medium text-primary">{episode.episode}</span>
      <h2 className="text-[16px] font-semibold leading-[22px] text-text-strong transition-colors group-hover:text-primary">
        {episode.name}
      </h2>
      <div className="flex items-center justify-between gap-3 text-[13px] leading-[18px] text-muted-foreground">
        <span>{formatDate(episode.air_date)}</span>
        <span className="mono">{episode.characters.length} characters</span>
      </div>
    </Link>
  );
}
