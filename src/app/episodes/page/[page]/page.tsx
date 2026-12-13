import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaticEntityIndex } from "@/components/StaticEntityIndex";
import { createMetadata } from "@/lib/seo";
import { getAllEpisodes, getPaginatedEpisodeParams, paginateItems } from "@/lib/static-data";

interface EpisodeIndexPageProps {
  params: Promise<{ page: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getPaginatedEpisodeParams();
}

export async function generateMetadata({ params }: EpisodeIndexPageProps): Promise<Metadata> {
  const { page } = await params;
  const pageNumber = Number.parseInt(page, 10);

  return createMetadata({
    title: `Rick and Morty Episode Guide - Page ${pageNumber}`,
    description: `Browse page ${pageNumber} of the Rick and Morty episode guide with season codes, air dates, and links to cast pages for every story.`,
    path: `/episodes/page/${pageNumber}`,
  });
}

export default async function EpisodeIndexPage({ params }: EpisodeIndexPageProps) {
  const { page } = await params;
  const pageNumber = Number.parseInt(page, 10);
  const episodes = getAllEpisodes();
  const seasonOptions = Array.from(
    new Set(episodes.map((episode) => episode.episode.slice(0, 3)))
  ).sort();
  const paginatedEpisodes = paginateItems(episodes, pageNumber);

  if (Number.isNaN(pageNumber) || pageNumber < 2 || pageNumber > paginatedEpisodes.totalPages) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-5 flex items-baseline justify-between gap-3">
        <h1 className="text-[24px] font-semibold leading-[30px] tracking-tight text-text-strong sm:text-[32px] sm:leading-[40px]">
          Episodes
          <span className="mono ml-2 align-middle text-[13px] font-medium text-muted-foreground">
            {paginatedEpisodes.totalCount}
          </span>
        </h1>
        <span className="text-[13px] text-muted-foreground">Page {pageNumber}</span>
      </header>

      <StaticEntityIndex
        entityType="episodes"
        initialItems={paginatedEpisodes.items}
        currentPage={paginatedEpisodes.currentPage}
        totalPages={paginatedEpisodes.totalPages}
        totalCount={paginatedEpisodes.totalCount}
        firstPageUrl="/episodes/"
        pageUrlPrefix="/episodes/page"
        searchPlaceholder="Search episodes…"
        emptyMessage="No episodes match this search."
        seasonOptions={seasonOptions}
      />
    </div>
  );
}
