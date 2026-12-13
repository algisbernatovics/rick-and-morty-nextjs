import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaticEntityIndex } from "@/components/StaticEntityIndex";
import { createMetadata } from "@/lib/seo";
import { getAllCharacters, getPaginatedCharacterParams, paginateItems } from "@/lib/static-data";

interface CharacterIndexPageProps {
  params: Promise<{ page: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getPaginatedCharacterParams();
}

export async function generateMetadata({ params }: CharacterIndexPageProps): Promise<Metadata> {
  const { page } = await params;
  const pageNumber = Number.parseInt(page, 10);

  return createMetadata({
    title: `Rick and Morty Characters Guide - Page ${pageNumber}`,
    description: `Browse page ${pageNumber} of the Rick and Morty character guide with searchable names, species, status, origin details, and links to every profile.`,
    path: `/characters/page/${pageNumber}`,
  });
}

export default async function CharacterIndexPage({ params }: CharacterIndexPageProps) {
  const { page } = await params;
  const pageNumber = Number.parseInt(page, 10);
  const characters = getAllCharacters();
  const paginatedCharacters = paginateItems(characters, pageNumber);

  if (Number.isNaN(pageNumber) || pageNumber < 2 || pageNumber > paginatedCharacters.totalPages) {
    notFound();
  }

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
        <span className="text-[13px] text-muted-foreground">Page {pageNumber}</span>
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
