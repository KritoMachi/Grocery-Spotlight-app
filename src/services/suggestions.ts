import { GEORGIA_PRODUCE } from "@/data/georgiaCalendar";
import { GROCERY_NAMES } from "@/data/groceryNames";
import type { ProduceEntry } from "@/types";

/**
 * The full pool the add bar suggests from: the curated Georgia produce
 * (names + aliases) first, then the broad everyday-grocery list.
 * Deduped case-insensitively; the produce tier wins ties so the curated
 * spelling is what gets suggested.
 */
export function buildSuggestionPool(produce: ProduceEntry[] = GEORGIA_PRODUCE): string[] {
  const pool: string[] = [];
  const seen = new Set<string>();
  const add = (name: string) => {
    const key = name.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    pool.push(name.trim());
  };
  for (const p of produce) {
    add(p.name);
    for (const alias of p.aliases) add(alias);
  }
  for (const name of GROCERY_NAMES) add(name);
  return pool;
}

/**
 * Case-insensitive substring matches against the pool, capped at `cap`
 * (default 4), skipping any name in `excluded` (case-insensitive).
 */
export function suggestItems(query: string, pool: string[], excluded: string[] = [], cap = 4): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const excludedKeys = new Set(excluded.map((n) => n.trim().toLowerCase()));
  const out: string[] = [];
  for (const name of pool) {
    if (out.length >= cap) break;
    const key = name.toLowerCase();
    if (excludedKeys.has(key)) continue;
    if (key.includes(q)) out.push(name);
  }
  return out;
}
