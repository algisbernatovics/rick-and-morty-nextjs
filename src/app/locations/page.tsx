import type { Metadata } from "next";
import { StaticEntityIndex } from "@/components/StaticEntityIndex";
import { createMetadata } from "@/lib/seo";
import { getAllLocations, paginateItems } from "@/lib/static-data";

export const dynamic = "force-static";

export const metadata: Metadata = createMetadata({
  title: "Rick and Morty Locations Guide",
  description:
    "Explore a searchable Rick and Morty locations guide with dimensions, location types, and linked resident pages.",
  path: "/locations",
});

export default function LocationsPage() {
  const locations = getAllLocations();
  const paginatedLocations = paginateItems(locations, 1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-5 flex items-baseline justify-between gap-3">
        <h1 className="text-[24px] font-semibold leading-[30px] tracking-tight text-text-strong sm:text-[32px] sm:leading-[40px]">
          Locations
          <span className="mono ml-2 align-middle text-[13px] font-medium text-muted-foreground">
            {paginatedLocations.totalCount}
          </span>
        </h1>
        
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
