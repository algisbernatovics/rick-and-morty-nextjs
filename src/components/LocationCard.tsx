import Link from "next/link";
import type { LocationData } from "@/types";

interface LocationCardProps {
  location: LocationData;
}

export function LocationCard({ location }: LocationCardProps) {
  return (
    <Link
      href={`/location/${location.id}/`}
      aria-label={`View ${location.name} location guide`}
      data-testid="location-card"
      className="panel panel-interactive focus-ring group flex flex-col gap-3 p-4"
    >
      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        {location.type}
      </span>
      <h2 className="text-[17px] font-semibold leading-snug text-text-strong transition-colors group-hover:text-primary">
        {location.name}
      </h2>
      <p className="text-[13px] text-muted-foreground">{location.dimension}</p>
      <p className="mt-auto pt-2 text-[13px] text-text-soft">
        <span className="mono text-text-strong">{location.residents.length}</span> known residents
      </p>
    </Link>
  );
}
