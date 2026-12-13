import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaticEntityIndex } from "@/components/StaticEntityIndex";
import { createMetadata } from "@/lib/seo";
import { getAllLocations, getPaginatedLocationParams, paginateItems } from "@/lib/static-data";

interface LocationIndexPageProps {
  params: Promise<{ page: string }>;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getPaginatedLocationParams();
}

export async function generateMetadata({ params }: LocationIndexPageProps): Promise<Metadata> {
  const { page } = await params;
  const pageNumber = Number.parseInt(page, 10);

  return createMetadata({
    title: `Rick and Morty Locations Guide - Page ${pageNumber}`,
    description: `Browse page ${pageNumber} of the Rick and Morty locations guide with dimensions, types, resident counts, and links to every location page.`,
    path: `/locations/page/${pageNumber}`,
  });
}

export default async function LocationIndexPage({ params }: LocationIndexPageProps) {
  const { page } = await params;
  const pageNumber = Number.parseInt(page, 10);
  const locations = getAllLocations();
  const paginatedLocations = paginateItems(locations, pageNumber);

  if (Number.isNaN(pageNumber) || pageNumber < 2 || pageNumber > paginatedLocations.totalPages) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-5 flex items-baseline justify-between gap-3">
        <h1 className="text-[24px] font-semibold leading-[30px] tracking-tight text-text-strong sm:text-[32px] sm:leading-[40px]">
          Locations
          <span className="mono ml-2 align-middle text-[13px] font-medium text-muted-foreground">
            {paginatedLocations.totalCount}
          </span>
        </h1>
        <span className="text-[13px] text-muted-foreground">Page {pageNumber}</span>
      </header>

      <StaticEntityIndex
        entityType="locations"
        initialItems={paginatedLocations.items}
        currentPage={paginatedLocations.currentPage}
        totalPages={paginatedLocations.totalPages}
        totalCount={paginatedLocations.totalCount}
        firstPageUrl="/locations/"
        pageUrlPrefix="/locations/page"
        searchPlaceholder="Search locations…"
        emptyMessage="No locations match this search."
      />
    </div>
  );
}
