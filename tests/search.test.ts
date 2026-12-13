import { describe, expect, it } from "vitest";
import { searchByName } from "@/lib/search";

const items = [
  { id: 1, name: "Rick Sanchez" },
  { id: 2, name: "Morty Smith" },
  { id: 3, name: "Summer Smith" },
  { id: 4, name: "rick prime" },
];

describe("searchByName", () => {
  it("matches case-insensitively on a substring", () => {
    const result = searchByName(items, "rick", 1);

    expect(result.info.count).toBe(2);
    expect(result.results.map((item) => item.id)).toEqual([1, 4]);
  });

  it("trims whitespace around the query", () => {
    expect(searchByName(items, "  smith  ", 1).info.count).toBe(2);
  });

  it("returns everything for an empty query", () => {
    const result = searchByName(items, "   ", 1);

    expect(result.info.count).toBe(4);
    expect(result.info.pages).toBe(1);
  });

  it("paginates matches and clamps the page", () => {
    const many = Array.from({ length: 25 }, (_, index) => ({ id: index, name: `Rick ${index}` }));

    expect(searchByName(many, "rick", 2).results).toHaveLength(5);
    expect(searchByName(many, "rick", 99).info.pages).toBe(2);
    expect(searchByName(many, "rick", 99).results).toHaveLength(5);
  });

  it("returns an empty page when nothing matches", () => {
    const result = searchByName(items, "squanchy", 1);

    expect(result.info.count).toBe(0);
    expect(result.info.pages).toBe(1);
    expect(result.results).toEqual([]);
  });
});
