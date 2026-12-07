import { buildSuggestionPool, suggestItems } from "@/services/suggestions";
import { GROCERY_NAMES } from "@/data/groceryNames";
import { GEORGIA_PRODUCE, matchProduce } from "@/data/georgiaCalendar";

describe("buildSuggestionPool", () => {
  it("includes produce names and aliases", () => {
    const pool = buildSuggestionPool();
    expect(pool).toContain("Satsuma mandarins");
    expect(pool).toContain("satsuma");
    expect(pool).toContain("collards");
  });

  it("includes generic grocery names", () => {
    const pool = buildSuggestionPool();
    expect(pool).toContain("Ground beef");
    expect(pool).toContain("Milk");
  });

  it("dedupes case-insensitively, keeping the produce (curated) spelling", () => {
    const pool = buildSuggestionPool();
    const lower = pool.map((n) => n.toLowerCase());
    const unique = new Set(lower);
    expect(unique.size).toBe(pool.length);
    // "tomato" exists in both tiers (produce alias + GROCERY_NAMES); the
    // produce spelling must win the tie.
    expect(lower).toContain("tomato");
    expect(pool).toContain("Tomatoes");
    expect(lower.filter((n) => n === "tomato")).toHaveLength(1);
  });

  it("keeps the produce tier first", () => {
    const pool = buildSuggestionPool();
    const firstProduce = GEORGIA_PRODUCE[0].name;
    expect(pool[0]).toBe(firstProduce);
  });
});

describe("suggestItems", () => {
  const pool = ["Ground beef", "Ground turkey", "Milk", "Eggs", "Tomatoes", "Chips"];

  it("matches case-insensitively", () => {
    expect(suggestItems("ground", pool, [])).toContain("Ground beef");
    expect(suggestItems("GROUNd", pool, [])).toContain("Ground turkey");
  });

  it("caps at 4", () => {
    const big = [...pool, "Ginger", "Grapes", "Garlic", "Green onions"];
    expect(suggestItems("g", big, [])).toHaveLength(4);
  });

  it("excludes names already on a list (case-insensitively)", () => {
    const out = suggestItems("ground", pool, ["ground beef"]);
    expect(out).not.toContain("Ground beef");
    expect(out).toContain("Ground turkey");
  });

  it("returns nothing for an empty query", () => {
    expect(suggestItems("", pool, [])).toEqual([]);
    expect(suggestItems("   ", pool, [])).toEqual([]);
  });

  it("returns nothing when nothing matches", () => {
    expect(suggestItems("zzz", pool, [])).toEqual([]);
  });
});

describe("addToList free-text path", () => {
  // The context is not unit-tested here (it needs the full provider); this pins the
  // contract the context relies on: names in neither tier are addable as plain items.
  it("a generic name (e.g. 'Ground beef') is in the pool and addable", () => {
    const pool = buildSuggestionPool();
    expect(pool).toContain("Ground beef");
    // Free-text add: the name is not a produce entry, so it becomes a plain item.
    expect(matchProduce("Ground beef")).toBeUndefined();
  });

  it("a produce name still resolves to its curated entry", () => {
    const matched = matchProduce("tomato");
    expect(matched).not.toBeNull();
    expect(matched?.name).toBe("Tomatoes");
  });
});

describe("GROCERY_NAMES sanity", () => {
  it("has a broad pool (100+ names)", () => {
    expect(GROCERY_NAMES.length).toBeGreaterThanOrEqual(100);
  });

  it("has no empty or duplicate entries", () => {
    const lower = GROCERY_NAMES.map((n) => n.trim().toLowerCase());
    expect(lower).not.toContain("");
    expect(new Set(lower).size).toBe(lower.length);
  });
});
