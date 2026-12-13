import type { Metadata } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CharacterRow } from "@/components/CharacterRow";
import { ShowMoreList } from "@/components/ShowMoreList";
import { JsonLd } from "@/components/ui/JsonLd";
import { buildEpisodeJsonLd, buildEpisodeSummary, createMetadata, formatEpisodeCode } from "@/lib/seo";
import { getCharactersByIds, getEpisodeById, getEpisodeIds, getLocationById } from "@/lib/static-data";
import { getIdFromUrl } from "@/lib/utils";

interface EpisodePageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getEpisodeIds().map((id) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: EpisodePageProps): Promise<Metadata> {
  const { id } = await params;
  const episodeId = Number.parseInt(id, 10);
  const episode = Number.isNaN(episodeId) ? undefined : getEpisodeById(episodeId);

  if (!episode) {
    return createMetadata({
      title: "Episode Not Found",
      description: "The requested Rick and Morty episode page could not be found.",
      path: `/episode/${id}`,
    });
  }

  return createMetadata({
    title: `${episode.name} Episode Guide`,
    description: buildEpisodeSummary(episode),
    path: `/episode/${episode.id}`,
  });
}

export default async function EpisodePage({ params }: EpisodePageProps) {
  const { id } = await params;
  const episodeId = Number.parseInt(id, 10);

  if (Number.isNaN(episodeId)) notFound();

  const episode = getEpisodeById(episodeId);
  if (!episode) notFound();

  const characterIds = episode.characters.map((url) => getIdFromUrl(url));
  const characters = getCharactersByIds(characterIds);
  const jsonLd = buildEpisodeJsonLd(episode);
  const nextEpisode = getEpisodeById(episode.id + 1);

  const connectedLocations = Array.from(
    new Map(
      characters
        .flatMap((character) => [character.origin.url, character.location.url])
        .map((url) => {
          const locationId = getIdFromUrl(url);
          return Number.isFinite(locationId) ? getLocationById(locationId) : undefined;
        })
        .filter((location): location is NonNullable<ReturnType<typeof getLocationById>> => Boolean(location))
        .map((location) => [location.id, location])
    ).values()
  ).slice(0, 8);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <JsonLd data={jsonLd} />

      <div className="flex items-center justify-between gap-3">
        <Link
          href="/episodes/"
          className="focus-ring inline-flex items-center gap-1 rounded text-[13px] font-medium text-text-soft transition-colors hover:text-primary"
        >
          <ChevronLeft size={14} aria-hidden="true" />
          All episodes
        </Link>

        {nextEpisode ? (
          <Link
            href={`/episode/${nextEpisode.id}/`}
            className="focus-ring inline-flex items-center gap-1 rounded text-[13px] text-text-soft transition-colors hover:text-primary"
          >
            Next: {nextEpisode.name}
            <ChevronRight size={14} aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      <header className="mt-6 border-b border-border-subtle pb-6">
        <p className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="mono font-medium text-secondary">{episode.episode}</span>
          <span className="text-text-soft">{formatEpisodeCode(episode.episode)}</span>
        </p>
        <h1 className="mt-1 text-[24px] font-bold leading-[30px] tracking-tight text-text-strong sm:text-[32px] sm:leading-[40px]">
          {episode.name}
        </h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-text-soft">
          <span>Aired {episode.air_date}</span>
          <span aria-hidden="true" className="text-border-strong">·</span>
          <span className="mono">{characters.length} featured characters</span>
        </p>
      </header>

      {connectedLocations.length > 0 ? (
        <section className="border-b border-border-subtle py-5">
          <h2 className="text-[13px] font-semibold text-text-strong">Locations in this episode</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {connectedLocations.map((location) => (
              <li key={location.id}>
                <Link
                  href={`/location/${location.id}/`}
                  className="focus-ring inline-flex rounded border border-border-subtle px-2.5 py-1 text-[12px] text-text-soft transition-colors hover:border-border-strong hover:text-text-strong"
                >
                  {location.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-8">
        <div className="flex items-baseline justify-between border-b border-border-subtle pb-2">
          <h2 className="text-[17px] font-semibold text-text-strong">Characters</h2>
          <span className="mono text-[13px] text-muted-foreground">{characters.length}</span>
        </div>

        <div className="mt-4">
          <ShowMoreList
            initialCount={16}
            step={16}
            itemLabel="characters"
            className="grid gap-x-6 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {characters.map((character) => (
              <CharacterRow key={character.id} character={character} />
            ))}
          </ShowMoreList>
        </div>
      </section>
    </div>
  );
}
