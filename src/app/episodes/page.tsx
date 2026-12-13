import type { Metadata } from "next";
import { StaticEntityIndex } from "@/components/StaticEntityIndex";
import { createMetadata } from "@/lib/seo";
import { getAllEpisodes, paginateItems } from "@/lib/static-data";

export const dynamic = "force-static";

export const metadata: Metadata = createMetadata({
  title: "Rick and Morty Episode Guide",
  description:
    "Browse a searchable Rick and Morty episode guide with episode codes, air dates, and links to full cast pages.",
  path: "/episodes",
});

export default function EpisodesPage() {
  const episodes = getAllEpisodes();
  const seasonOptions = Array.from(
    new Set(episodes.map((episode) => episode.episode.slice(0, 3)))
  ).sort();
  const paginatedEpisodes = paginateItems(episodes, 1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-5 flex items-baseline justify-between gap-3">
        <h1 className="text-[24px] font-semibold leading-[30px] tracking-tight text-text-strong sm:text-[32px] sm:leading-[40px]">
          Episodes
          <span className="mono ml-2 align-middle text-[13px] font-medium text-muted-foreground">
            {paginatedEpisodes.totalCount}
          </span>
        </h1>
        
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
