import { describe, expect, it } from "vitest";
import { toSearchItems, type SearchIndex } from "@/lib/search-index";

const index: SearchIndex = {
  generatedAt: "2026-01-01T00:00:00.000Z",
  characters: [
    {
      id: 1,
      name: "Rick Sanchez",
      status: "Alive",
      species: "Human",
      type: "",
      gender: "Male",
      image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
      origin: { name: "Earth (C-137)", url: "https://rickandmortyapi.com/api/location/1" },
      location: { name: "Citadel of Ricks", url: "https://rickandmortyapi.com/api/location/3" },
    },
  ],
  episodes: [{ id: 1, name: "Pilot", air_date: "December 2, 2013", episode: "S01E01", characterCount: 14 }],
  locations: [{ id: 1, name: "Earth (C-137)", type: "Planet", dimension: "Dimension C-137", residentCount: 8 }],
};

describe("toSearchItems", () => {
  it("widens character records without inventing episode links", () => {
    const [character] = toSearchItems(index, "characters");

    expect(character.name).toBe("Rick Sanchez");
    expect(character.image).toContain("avatar/1");
    expect(character.episode).toEqual([]);
  });

  it("keeps episode character counts for the card copy", () => {
    const [episode] = toSearchItems(index, "episodes");

    expect(episode.characters).toHaveLength(14);
    expect(episode.episode).toBe("S01E01");
  });

  it("keeps location resident counts for the card copy", () => {
    const [location] = toSearchItems(index, "locations");

    expect(location.residents).toHaveLength(8);
    expect(location.dimension).toBe("Dimension C-137");
  });
});
