import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EpisodeRow } from "@/components/EpisodeRow";
import { JsonLd } from "@/components/ui/JsonLd";
import { SafeImage } from "@/components/ui/SafeImage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ShowMoreList } from "@/components/ShowMoreList";
import { buildCharacterJsonLd, buildCharacterSummary, createMetadata } from "@/lib/seo";
import { getCharacterById, getCharacterIds, getEpisodesByIds } from "@/lib/static-data";
import { getEntityHrefFromApiUrl, getIdFromUrl } from "@/lib/utils";

interface CharacterPageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getCharacterIds().map((id) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: CharacterPageProps): Promise<Metadata> {
  const { id } = await params;
  const characterId = Number.parseInt(id, 10);
  const character = Number.isNaN(characterId) ? undefined : getCharacterById(characterId);

  if (!character) {
    return createMetadata({
      title: "Character Not Found",
      description: "The requested Rick and Morty character page could not be found.",
      path: `/character/${id}`,
    });
  }

  return createMetadata({
    title: `${character.name} Character Guide`,
    description: buildCharacterSummary(character),
    path: `/character/${character.id}`,
  });
}

export default async function CharacterPage({ params }: CharacterPageProps) {
  const { id } = await params;
  const characterId = Number.parseInt(id, 10);

  if (Number.isNaN(characterId)) notFound();

  const character = getCharacterById(characterId);
  if (!character) notFound();

  const episodeIds = character.episode.map((url) => getIdFromUrl(url));
  const episodes = getEpisodesByIds(episodeIds);
  const summary = buildCharacterSummary(character);
  const jsonLd = buildCharacterJsonLd(character);
  const originHref = getEntityHrefFromApiUrl(character.origin.url, "location");
  const locationHref = getEntityHrefFromApiUrl(character.location.url, "location");

  const meta = [
    { label: "Species", value: character.species },
    { label: "Gender", value: character.gender },
    ...(character.type ? [{ label: "Type", value: character.type }] : []),
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <JsonLd data={jsonLd} />

      <Link
        href="/"
        className="focus-ring inline-flex items-center gap-1 rounded text-[13px] font-medium text-text-soft transition-colors hover:text-primary"
      >
        <ChevronLeft size={14} aria-hidden="true" />
        All characters
      </Link>

      <div className="mt-6 grid items-start gap-6 md:grid-cols-[260px_1fr] md:gap-8">
        <div data-testid="character-portrait" className="relative aspect-square w-full max-w-[160px] sm:max-w-[260px] overflow-hidden rounded-[12px] bg-surface-high">
          <SafeImage
            src={character.image}
            alt={character.name}
            fill
            priority
            sizes="(min-width: 768px) 260px, 100vw"
            className="object-cover"
          />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[24px] font-bold leading-[30px] tracking-tight text-text-strong sm:text-[32px] sm:leading-[40px]">
              {character.name}
            </h1>
            <StatusBadge status={character.status} />
          </div>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-soft">{summary}</p>

          <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3 border-t border-border-subtle pt-4 sm:grid-cols-3">
            {meta.map((row) => (
              <div key={row.label}>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  {row.label}
                </dt>
                <dd className="mt-0.5 text-sm text-text-strong">{row.value}</dd>
              </div>
            ))}

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Origin
              </dt>
              <dd className="mt-0.5 text-sm text-text-strong">
                {originHref ? (
                  <Link href={originHref} className="focus-ring rounded hover:text-primary">
                    {character.origin.name}
                  </Link>
                ) : (
                  character.origin.name
                )}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Last known location
              </dt>
              <dd className="mt-0.5 text-sm text-text-strong">
                {locationHref ? (
                  <Link href={locationHref} className="focus-ring rounded hover:text-primary">
                    {character.location.name}
                  </Link>
                ) : (
                  character.location.name
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="mt-10">
        <div className="flex items-baseline justify-between border-b border-border-subtle pb-2">
          <h2 className="text-[17px] font-semibold text-text-strong">Episodes</h2>
          <span className="mono text-[13px] text-muted-foreground">{episodes.length} appearances</span>
        </div>

        <ShowMoreList initialCount={12} step={12} itemLabel="episodes" className="divide-y divide-border-subtle">
          {episodes.map((episode) => (
            <EpisodeRow key={episode.id} episode={episode} />
          ))}
        </ShowMoreList>
      </section>
    </div>
  );
}
