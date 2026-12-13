import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CharacterRow } from "@/components/CharacterRow";
import { ShowMoreList } from "@/components/ShowMoreList";
import { JsonLd } from "@/components/ui/JsonLd";
import { buildLocationJsonLd, buildLocationSummary, createMetadata } from "@/lib/seo";
import { getAllLocations, getCharactersByIds, getLocationById, getLocationIds } from "@/lib/static-data";
import { getIdFromUrl } from "@/lib/utils";

interface LocationPageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getLocationIds().map((id) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: LocationPageProps): Promise<Metadata> {
  const { id } = await params;
  const locationId = Number.parseInt(id, 10);
  const location = Number.isNaN(locationId) ? undefined : getLocationById(locationId);

  if (!location) {
    return createMetadata({
      title: "Location Not Found",
      description: "The requested Rick and Morty location page could not be found.",
      path: `/location/${id}`,
    });
  }

  return createMetadata({
    title: `${location.name} Location Guide`,
    description: buildLocationSummary(location),
    path: `/location/${location.id}`,
  });
}

export default async function LocationPage({ params }: LocationPageProps) {
  const { id } = await params;
  const locationId = Number.parseInt(id, 10);

  if (Number.isNaN(locationId)) notFound();

  const location = getLocationById(locationId);
  if (!location) notFound();

  const characterIds = location.residents.map((url) => getIdFromUrl(url));
  const characters = getCharactersByIds(characterIds);
  const jsonLd = buildLocationJsonLd(location);

  const relatedLocations = getAllLocations()
    .filter((candidate) => {
      if (candidate.id === location.id) return false;
      return candidate.dimension === location.dimension || candidate.type === location.type;
    })
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <JsonLd data={jsonLd} />

      <Link
        href="/locations/"
        className="focus-ring inline-flex items-center gap-1 rounded text-[13px] font-medium text-text-soft transition-colors hover:text-primary"
      >
        <ChevronLeft size={14} aria-hidden="true" />
        All locations
      </Link>

      <header className="mt-6 border-b border-border-subtle pb-6">
        <p className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="text-secondary">{location.type}</span>
          <span aria-hidden="true" className="text-border-strong">·</span>
          <span className="text-text-soft">{location.dimension}</span>
        </p>
        <div className="mt-1 flex items-end justify-between gap-4">
          <h1 className="text-[24px] font-bold leading-[30px] tracking-tight text-text-strong sm:text-[32px] sm:leading-[40px]">
            {location.name}
          </h1>
          <p className="shrink-0 text-right">
            <span className="mono block text-[24px] font-semibold leading-none text-text-strong">
              {characters.length}
            </span>
            <span className="text-[11px] text-muted-foreground">Known residents</span>
          </p>
        </div>


      </header>

      <section className="mt-8">
        <div className="flex items-baseline justify-between border-b border-border-subtle pb-2">
          <h2 className="text-[17px] font-semibold text-text-strong">Residents</h2>
          <span className="mono text-[13px] text-muted-foreground">{characters.length}</span>
        </div>

        {characters.length > 0 ? (
          <div className="mt-4">
            <ShowMoreList
              initialCount={16}
              step={16}
              itemLabel="residents"
              className="grid gap-x-6 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {characters.map((character) => (
                <CharacterRow key={character.id} character={character} />
              ))}
            </ShowMoreList>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">No known residents in this location yet.</p>
        )}
      </section>

      {relatedLocations.length > 0 ? (
        <section className="mt-8 border-t border-border-subtle pt-5">
          <h2 className="text-[13px] font-semibold text-text-strong">Related locations</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
            {relatedLocations.map((related) => (
              <li key={related.id}>
                <Link
                  href={`/location/${related.id}/`}
                  className="focus-ring rounded text-[13px] text-text-soft transition-colors hover:text-secondary"
                >
                  {related.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
