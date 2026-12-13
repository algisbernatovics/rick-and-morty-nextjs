import type { Character, Episode, LocationData } from "@/types";

/**
 * Client-side search index.
 *
 * Generated at build time by `scripts/build-search-index.mjs` and fetched on the
 * first search only, so list pages never ship the full API snapshot.
 */

interface IndexCharacter {
  id: number;
  name: string;
  status: Character["status"];
  species: string;
  type: string;
  gender: Character["gender"];
  image: string;
  origin: { name: string; url: string };
  location: { name: string; url: string };
}

interface IndexEpisode {
  id: number;
  name: string;
  air_date: string;
  episode: string;
  characterCount: number;
}

interface IndexLocation {
  id: number;
  name: string;
  type: string;
  dimension: string;
  residentCount: number;
}

export interface SearchIndex {
  generatedAt: string;
  characters: IndexCharacter[];
  episodes: IndexEpisode[];
  locations: IndexLocation[];
}

export type SearchEntityType = "characters" | "episodes" | "locations";

let indexPromise: Promise<SearchIndex> | null = null;

export function loadSearchIndex(): Promise<SearchIndex> {
  indexPromise ??= fetch("/data/search-index.json", { cache: "force-cache" })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Search index request failed: ${response.status}`);
      }

      return response.json() as Promise<SearchIndex>;
    })
    .catch((error: unknown) => {
      indexPromise = null;
      throw error;
    });

  return indexPromise;
}

/**
 * Search results are rendered with the same cards as the paginated lists, so the
 * slim records are widened back to the entity types. Only the fields the cards
 * read are present; arrays the cards do not use stay empty.
 */
export function toSearchItems(index: SearchIndex, entityType: "characters"): Character[];
export function toSearchItems(index: SearchIndex, entityType: "episodes"): Episode[];
export function toSearchItems(index: SearchIndex, entityType: "locations"): LocationData[];
export function toSearchItems(
  index: SearchIndex,
  entityType: SearchEntityType
): Character[] | Episode[] | LocationData[];
export function toSearchItems(
  index: SearchIndex,
  entityType: SearchEntityType
): Character[] | Episode[] | LocationData[] {
  if (entityType === "characters") {
    return index.characters.map((record) => ({
      ...record,
      episode: [],
      url: "",
      created: "",
    }));
  }

  if (entityType === "episodes") {
    return index.episodes.map((record) => ({
      id: record.id,
      name: record.name,
      air_date: record.air_date,
      episode: record.episode,
      characters: new Array<string>(record.characterCount).fill(""),
      url: "",
      created: "",
    }));
  }

  return index.locations.map((record) => ({
    id: record.id,
    name: record.name,
    type: record.type,
    dimension: record.dimension,
    residents: new Array<string>(record.residentCount).fill(""),
    url: "",
    created: "",
  }));
}
