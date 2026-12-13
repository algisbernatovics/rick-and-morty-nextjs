import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import type { Character } from "@/types";

interface CharacterCardProps {
  character: Character;
  /** h2 on list pages, h3 inside detail sections. */
  headingLevel?: "h2" | "h3";
}

const statusDot: Record<string, string> = {
  Alive: "bg-status-alive",
  Dead: "bg-status-dead",
  unknown: "bg-status-unknown",
};

const statusLabel: Record<string, string> = {
  Alive: "Alive",
  Dead: "Dead",
  unknown: "Unknown",
};

/**
 * Pixel parity with the Stitch card spec.
 *  - mobile: borderless row, 56px thumb, name + status on one line, meta line
 *  - desktop: tinted card, 12px padding, inset image (8px radius), three lines
 */
export function CharacterCard({ character, headingLevel = "h2" }: CharacterCardProps) {
  const Heading = headingLevel;
  const href = `/character/${character.id}/`;
  const dot = statusDot[character.status] ?? statusDot.unknown;
  const label = statusLabel[character.status] ?? "Unknown";

  return (
    <article
      data-testid="character-card"
      className="group relative flex gap-3 rounded-[8px] px-1 py-3 transition-colors hover:bg-surface-low sm:flex-col sm:rounded-[12px] sm:bg-surface-low sm:p-3 sm:hover:bg-surface"
    >
      <Link
        href={href}
        aria-label={`${character.name} — character guide`}
        className="focus-ring absolute inset-0 z-10 rounded-[8px] sm:rounded-[12px]"
      />

      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[8px] bg-surface-high sm:aspect-square sm:h-auto sm:w-full">
        <SafeImage
          src={character.image}
          alt={character.name}
          fill
          sizes="(min-width: 640px) 25vw, 56px"
          className="rounded-[8px] object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2 sm:block">
          <Heading
            data-testid="card-name"
            className="truncate text-[16px] font-semibold leading-[22px] text-text-strong transition-colors group-hover:text-primary"
          >
            {character.name}
          </Heading>

          <span className="flex shrink-0 items-center gap-1.5 sm:hidden">
            <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
            <span className="text-[13px] leading-[18px] text-text-soft">{label}</span>
          </span>
        </div>

        {/* mobile: species · location on one line */}
        <p data-testid="card-meta" className="truncate text-[13px] leading-[18px] text-muted-foreground sm:hidden">
          {character.species} · {character.location.name}
        </p>

        {/* desktop: status line, then location line */}
        <p className="hidden items-center gap-1.5 text-[13px] leading-[18px] text-text-soft sm:flex">
          <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
          {label} · {character.species}
        </p>
        <p className="hidden truncate text-[13px] leading-[18px] text-muted-foreground sm:block">
          {character.location.name}
        </p>
      </div>
    </article>
  );
}
