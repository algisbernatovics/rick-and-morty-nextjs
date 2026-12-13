import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { Character } from "@/types";

interface CharacterRowProps {
  character: Character;
}

/** Compact character row used inside detail pages (episode cast, location residents). */
export function CharacterRow({ character }: CharacterRowProps) {
  return (
    <Link
      href={`/character/${character.id}/`}
      className="focus-ring group flex items-center gap-3 rounded px-1 py-1.5 transition-colors hover:bg-surface-low"
    >
      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded bg-surface-high">
        <SafeImage
          src={character.image}
          alt={character.name}
          fill
          sizes="36px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0">
        <p className="truncate text-[14px] font-medium text-text-strong transition-colors group-hover:text-primary">
          {character.name}
        </p>
        <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <StatusBadge status={character.status} />
          <span aria-hidden="true">·</span>
          <span className="truncate">{character.species}</span>
        </p>
      </div>
    </Link>
  );
}
