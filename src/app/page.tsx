import type { Metadata } from "next";
import { StaticEntityIndex } from "@/components/StaticEntityIndex";
import { createMetadata } from "@/lib/seo";
import { getAllCharacters, paginateItems } from "@/lib/static-data";

export const dynamic = "force-static";

export const metadata: Metadata = createMetadata({
  title: "Rick and Morty Explorer",
  description:
    "Browse a searchable Rick and Morty character guide with names, species, status, origin, and linked episode appearances.",
  path: "/",
});

export default function Home() {
  const characters = getAllCharacters();
  const paginatedCharacters = paginateItems(characters, 1);
  const speciesOptions = Array.from(new Set(characters.map((character) => character.species))).sort((a, b) =>
    a.localeCompare(b)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-5 flex items-baseline justify-between gap-3">
        <h1 className="text-[24px] font-semibold leading-[30px] tracking-tight text-text-strong sm:text-[32px] sm:leading-[40px]">
          Characters
          <span className="mono ml-2 align-middle text-[13px] font-medium text-muted-foreground">
            {paginatedCharacters.totalCount}
          </span>
        </h1>
        
      </header>

      <StaticEntityIndex
        entityType="characters"
        initialItems={paginatedCharacters.items}
        currentPage={paginatedCharacters.currentPage}
        totalPages={paginatedCharacters.totalPages}
        totalCount={paginatedCharacters.totalCount}
        firstPageUrl="/"
        pageUrlPrefix="/characters/page"
        searchPlaceholder="Search characters…"
        emptyMessage="No characters match this filter."
        speciesOptions={speciesOptions}
      />
    </div>
  );
}
