import { describe, expect, it } from "vitest";
import {
  buildCharacterSummary,
  buildEpisodeSummary,
  buildLocationSummary,
  formatEpisodeCode,
  getAbsoluteUrl,
} from "@/lib/seo";
import type { Character, Episode, LocationData } from "@/types";

const character: Character = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  type: "",
  gender: "Male",
  origin: { name: "Earth (C-137)", url: "https://rickandmortyapi.com/api/location/1" },
  location: { name: "Citadel of Ricks", url: "https://rickandmortyapi.com/api/location/3" },
  image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  episode: ["https://rickandmortyapi.com/api/episode/1", "https://rickandmortyapi.com/api/episode/2"],
  url: "https://rickandmortyapi.com/api/character/1",
  created: "2017-11-04T18:48:46.250Z",
};

const episode: Episode = {
  id: 1,
  name: "Pilot",
  air_date: "December 2, 2013",
  episode: "S01E01",
  characters: ["https://rickandmortyapi.com/api/character/1"],
  url: "https://rickandmortyapi.com/api/episode/1",
  created: "2017-11-10T12:56:33.798Z",
};

const location: LocationData = {
  id: 1,
  name: "Earth (C-137)",
  type: "Planet",
  dimension: "Dimension C-137",
  residents: ["https://rickandmortyapi.com/api/character/1"],
  url: "https://rickandmortyapi.com/api/location/1",
  created: "2017-11-10T12:42:04.162Z",
};

describe("formatEpisodeCode", () => {
  it("expands a season/episode code", () => {
    expect(formatEpisodeCode("S01E05")).toBe("Season 1, Episode 5");
  });

  it("leaves unknown formats untouched", () => {
    expect(formatEpisodeCode("special")).toBe("special");
  });
});

describe("summary builders", () => {
  it("describes a character with origin, location and episode count", () => {
    const summary = buildCharacterSummary(character);

    expect(summary).toContain("Rick Sanchez is a alive human character");
    expect(summary).toContain("Origin: Earth (C-137)");
    expect(summary).toContain("Appears in 2 episodes");
  });

  it("uses singular wording for one episode", () => {
    expect(buildCharacterSummary({ ...character, episode: ["x"] })).toContain("Appears in 1 episode.");
  });

  it("describes an episode and a location", () => {
    expect(buildEpisodeSummary(episode)).toContain("Season 1, Episode 1");
    expect(buildLocationSummary(location)).toContain("Planet");
  });
});

describe("getAbsoluteUrl", () => {
  it("keeps a trailing slash for page routes", () => {
    expect(getAbsoluteUrl("/character/1")).toMatch(/\/character\/1\/$/);
  });

  it("does not append a slash to file paths", () => {
    expect(getAbsoluteUrl("/sitemap.xml")).toMatch(/\/sitemap\.xml$/);
  });
});
