import { describe, expect, it } from "vitest";
import { getTotalPages, paginateItems } from "@/lib/static-data";

const items = Array.from({ length: 45 }, (_, index) => ({ id: index + 1 }));

describe("getTotalPages", () => {
  it("rounds up and never returns zero", () => {
    expect(getTotalPages(0)).toBe(1);
    expect(getTotalPages(1)).toBe(1);
    expect(getTotalPages(20)).toBe(1);
    expect(getTotalPages(21)).toBe(2);
    expect(getTotalPages(826)).toBe(42);
  });

  it("respects a custom page size", () => {
    expect(getTotalPages(45, 10)).toBe(5);
  });
});

describe("paginateItems", () => {
  it("slices the requested page", () => {
    const page = paginateItems(items, 2);

    expect(page.currentPage).toBe(2);
    expect(page.totalPages).toBe(3);
    expect(page.totalCount).toBe(45);
    expect(page.items).toHaveLength(20);
    expect(page.items[0].id).toBe(21);
  });

  it("returns the shorter last page", () => {
    expect(paginateItems(items, 3).items).toHaveLength(5);
  });

  it("clamps out-of-range and invalid pages", () => {
    expect(paginateItems(items, 0).currentPage).toBe(1);
    expect(paginateItems(items, -7).currentPage).toBe(1);
    expect(paginateItems(items, 99).currentPage).toBe(3);
    expect(paginateItems(items, Number.NaN).currentPage).toBe(1);
  });
});
