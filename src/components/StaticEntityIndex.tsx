"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import type { APIResponse, Character, Episode, LocationData } from "@/types";
import { CharacterCard } from "@/components/CharacterCard";
import { EpisodeCard } from "@/components/EpisodeCard";
import { LocationCard } from "@/components/LocationCard";
import { Pagination } from "@/components/Pagination";
import { searchByName } from "@/lib/search";
import { loadSearchIndex, toSearchItems, type SearchEntityType } from "@/lib/search-index";
import { LIST_PAGE_SIZE } from "@/lib/constants";

type EntityItem = Character | Episode | LocationData;

interface StaticEntityIndexProps {
  entityType: SearchEntityType;
  initialItems: EntityItem[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  firstPageUrl: string;
  pageUrlPrefix: string;
  searchPlaceholder: string;
  emptyMessage: string;
  speciesOptions?: string[];
  seasonOptions?: string[];
}

type FilterState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; result: APIResponse<EntityItem> }
  | { status: "error" };

const ALL = "all";
const DEBOUNCE_MS = 300;

export function StaticEntityIndex({
  entityType,
  initialItems,
  currentPage,
  totalPages,
  totalCount,
  firstPageUrl,
  pageUrlPrefix,
  searchPlaceholder,
  emptyMessage,
  speciesOptions,
  seasonOptions,
}: StaticEntityIndexProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(ALL);
  const [species, setSpecies] = useState(ALL);
  const [season, setSeason] = useState(ALL);
  const [filterPage, setFilterPage] = useState(1);
  const [filterState, setFilterState] = useState<FilterState>({ status: "idle" });
  const searchId = useId();
  const requestId = useRef(0);

  const trimmedQuery = query.trim();
  const filtersActive =
    trimmedQuery.length > 0 || status !== ALL || species !== ALL || season !== ALL;

  const activeResult = filterState.status === "ready" ? filterState.result : null;
  const items = activeResult ? activeResult.results : initialItems;
  const total = activeResult ? activeResult.info.count : totalCount;
  const pageForRange = activeResult ? filterPage : currentPage;
  const rangeStart = total === 0 ? 0 : (pageForRange - 1) * LIST_PAGE_SIZE + 1;
  const rangeEnd = Math.min(pageForRange * LIST_PAGE_SIZE, total);

  const gridClassName = useMemo(
    () =>
      entityType === "characters"
        ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
    [entityType]
  );

  const applyFilters = useCallback(
    async (page: number) => {
      const hasQuery = trimmedQuery.length > 0;
      const hasFacet = status !== ALL || species !== ALL || season !== ALL;

      if (!hasQuery && !hasFacet) {
        setFilterState({ status: "idle" });
        setFilterPage(1);
        return;
      }

      const id = ++requestId.current;
      setFilterState((state) => (state.status === "ready" ? state : { status: "loading" }));

      try {
        const index = await loadSearchIndex();
        let catalog = toSearchItems(index, entityType) as EntityItem[];

        if (status !== ALL) {
          catalog = catalog.filter(
            (item) => "status" in item && item.status.toLowerCase() === status.toLowerCase()
          );
        }
        if (species !== ALL) {
          catalog = catalog.filter(
            (item) => "species" in item && item.species.toLowerCase() === species.toLowerCase()
          );
        }
        if (season !== ALL) {
          catalog = catalog.filter(
            (item) =>
              "episode" in item && typeof item.episode === "string" && item.episode.startsWith(season)
          );
        }

        const result = hasQuery
          ? searchByName(catalog, trimmedQuery, page)
          : paginateLocal(catalog, page);

        if (id !== requestId.current) return; // a newer filter request won

        setFilterState({ status: "ready", result });
        setFilterPage(page);
      } catch {
        if (id !== requestId.current) return;
        setFilterState({ status: "error" });
      }
    },
    [entityType, season, species, status, trimmedQuery]
  );

  // Live filtering: debounce typing, react instantly to selects.
  useEffect(() => {
    const hasFacet = status !== ALL || species !== ALL || season !== ALL;
    if (!trimmedQuery && !hasFacet) return;

    const timer = setTimeout(() => {
      void applyFilters(1);
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [applyFilters, season, species, status, trimmedQuery]);

  function resetIfEmpty(next: { query?: string; status?: string; species?: string; season?: string }) {
    const nextQuery = (next.query ?? query).trim();
    const nextStatus = next.status ?? status;
    const nextSpecies = next.species ?? species;
    const nextSeason = next.season ?? season;

    if (!nextQuery && nextStatus === ALL && nextSpecies === ALL && nextSeason === ALL) {
      setFilterState({ status: "idle" });
      setFilterPage(1);
    }
  }

  function clearFilters() {
    setQuery("");
    setStatus(ALL);
    setSpecies(ALL);
    setSeason(ALL);
    setFilterState({ status: "idle" });
    setFilterPage(1);
  }

  const selectClass =
    "focus-ring h-11 rounded-[8px] border border-border-subtle bg-surface-low px-2 text-[15px] text-text-soft transition-colors hover:border-border-strong";

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void applyFilters(1);
        }}
        className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <div className="relative w-full sm:max-w-xs">
          <label htmlFor={searchId} className="sr-only">
            {searchPlaceholder}
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={16}
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              resetIfEmpty({ query: event.target.value });
            }}
            placeholder={searchPlaceholder}
            aria-describedby={`${searchId}-status`}
            className="focus-ring h-11 w-full rounded-[8px] border border-border-subtle bg-surface-low pl-9 pr-3 text-[15px] text-text-strong transition-colors placeholder:text-muted-foreground hover:border-border-strong"
          />
        </div>

        {speciesOptions ? (
          <div className="flex gap-2">
            <label className="sr-only" htmlFor={`${searchId}-status-select`}>
              Filter by status
            </label>
            <select
              id={`${searchId}-status-select`}
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                resetIfEmpty({ status: event.target.value });
              }}
              className={selectClass}
            >
              <option value={ALL}>All statuses</option>
              <option value="alive">Alive</option>
              <option value="dead">Dead</option>
              <option value="unknown">Unknown</option>
            </select>

            <label className="sr-only" htmlFor={`${searchId}-species-select`}>
              Filter by species
            </label>
            <select
              id={`${searchId}-species-select`}
              value={species}
              onChange={(event) => {
                setSpecies(event.target.value);
                resetIfEmpty({ species: event.target.value });
              }}
              className={`${selectClass} max-w-[11rem]`}
            >
              <option value={ALL}>All species</option>
              {speciesOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {seasonOptions ? (
          <div className="flex gap-2">
            <label className="sr-only" htmlFor={`${searchId}-season-select`}>
              Filter by season
            </label>
            <select
              id={`${searchId}-season-select`}
              value={season}
              onChange={(event) => {
                setSeason(event.target.value);
                resetIfEmpty({ season: event.target.value });
              }}
              className={selectClass}
            >
              <option value={ALL}>All seasons</option>
              {seasonOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="ml-auto flex items-center gap-3">
          <p className="mono text-[13px] text-muted-foreground">
            {filterState.status === "loading" && !activeResult ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="animate-spin" size={12} aria-hidden="true" />
                Filtering
              </span>
            ) : (
              <>
                {rangeStart}–{rangeEnd} of {total}
              </>
            )}
          </p>

          {filtersActive ? (
            <button
              type="button"
              onClick={clearFilters}
              className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-border-subtle bg-surface-low px-2.5 text-[13px] font-medium text-text-soft transition-colors hover:border-border-strong hover:text-text-strong"
            >
              <X size={13} aria-hidden="true" />
              Clear
            </button>
          ) : null}
        </div>
      </form>

      <p id={`${searchId}-status`} className="sr-only" role="status" aria-live="polite">
        {filterState.status === "loading"
          ? "Filtering results."
          : `${total} ${entityType} match the current filters.`}
      </p>

      {filterState.status === "loading" && !activeResult ? (
        <div className="flex items-center justify-center gap-3 py-16 text-muted-foreground">
          <Loader2 className="animate-spin" size={18} aria-hidden="true" />
          <span className="text-sm font-medium">Filtering…</span>
        </div>
      ) : filterState.status === "error" ? (
        <div className="panel p-10 text-center">
          <p className="text-base font-semibold text-status-dead">Filter data unavailable</p>
          <p className="mt-2 text-sm text-muted-foreground">
            The filter index could not be loaded. Reload the page, or browse the paginated index.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="focus-ring mt-5 rounded bg-surface-high px-4 py-2 text-sm font-medium text-text-strong"
          >
            Back to the full list
          </button>
        </div>
      ) : items.length > 0 ? (
        <div className={gridClassName}>{renderItems(entityType, items)}</div>
      ) : (
        <div className="panel p-10 text-center">
          <p className="text-base font-semibold text-text-strong">{emptyMessage}</p>
        </div>
      )}

      {activeResult ? (
        <FilterPagination
          currentPage={filterPage}
          totalPages={activeResult.info.pages}
          onPageChange={(page) => void applyFilters(page)}
        />
      ) : (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          firstPageUrl={firstPageUrl}
          pageUrlPrefix={pageUrlPrefix}
        />
      )}
    </>
  );
}

function paginateLocal(catalog: EntityItem[], page: number): APIResponse<EntityItem> {
  const totalCount = catalog.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / LIST_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * LIST_PAGE_SIZE;

  return {
    info: {
      count: totalCount,
      pages: totalPages,
      next: currentPage < totalPages ? "local-filter" : null,
      prev: currentPage > 1 ? "local-filter" : null,
    },
    results: catalog.slice(start, start + LIST_PAGE_SIZE),
  };
}

function renderItems(entityType: SearchEntityType, items: EntityItem[]) {
  if (entityType === "characters") {
    return (items as Character[]).map((character) => (
      <CharacterCard key={character.id} character={character} />
    ));
  }

  if (entityType === "episodes") {
    return (items as Episode[]).map((episode) => <EpisodeCard key={episode.id} episode={episode} />);
  }

  return (items as LocationData[]).map((location) => (
    <LocationCard key={location.id} location={location} />
  ));
}

function FilterPagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <button
        type="button"
        disabled={currentPage <= 1}
        aria-label="Previous results page"
        onClick={() => onPageChange(currentPage - 1)}
        className="focus-ring rounded px-2 py-1.5 text-[13px] font-medium text-text-soft transition-colors hover:text-text-strong disabled:pointer-events-none disabled:opacity-40"
      >
        Prev
      </button>
      <span className="mono text-[13px] text-muted-foreground">
        {currentPage} / {totalPages}
      </span>
      <button
        type="button"
        disabled={currentPage >= totalPages}
        aria-label="Next results page"
        onClick={() => onPageChange(currentPage + 1)}
        className="focus-ring rounded px-2 py-1.5 text-[13px] font-medium text-text-soft transition-colors hover:text-text-strong disabled:pointer-events-none disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}
