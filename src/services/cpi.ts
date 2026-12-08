import AsyncStorage from "@react-native-async-storage/async-storage";
import { CPI_SAMPLE_START, CPI_SAMPLE_VALS } from "@/data/cpiSample";

export type CpiCat = {
  id: string;
  seriesId: string;
  name: string;
  official: string;
};

export type CpiPt = {
  year: number;
  month: number;
  label: string;
  value: number;
};

export type CpiSlot = {
  year: number;
  month: number;
  label: string;
  pt: CpiPt | null;
};

export type CpiRange = {
  id: string;
  label: string;
  months: number;
};

export type CpiMap = Record<string, CpiPt[]>;

export type CpiOrigin = "live" | "cache" | "sample";

export type CpiResult = {
  map: CpiMap;
  origin: CpiOrigin;
  savedAt?: number;
};

export type CpiDir = "up" | "down" | "flat" | "none";

export const CPI_CATS: CpiCat[] = [
  { id: "all", seriesId: "CUUR0000SAF11", name: "All groceries", official: "Food at home" },
  { id: "produce", seriesId: "CUUR0000SAF113", name: "Fruits & vegetables", official: "Fruits and vegetables" },
  { id: "protein", seriesId: "CUUR0000SAF112", name: "Meat, fish & eggs", official: "Meats, poultry, fish, and eggs" },
  { id: "dairy", seriesId: "CUUR0000SEFJ", name: "Dairy", official: "Dairy and related products" },
  { id: "bakery", seriesId: "CUUR0000SAF111", name: "Cereals & bakery", official: "Cereals and bakery products" },
  { id: "drinks", seriesId: "CUUR0000SAF114", name: "Drinks", official: "Nonalcoholic beverages and beverage materials" },
  { id: "other", seriesId: "CUUR0000SAF115", name: "Other groceries", official: "Other food at home" },
];

export const CPI_CACHE_KEY = "cpi-cache-v2";

const BLS_URL = "https://api.bls.gov/publicAPI/v1/timeseries/data/";
const BLS_URL_V2 = "https://api.bls.gov/publicAPI/v2/timeseries/data/";
const FRESH_MS = 24 * 60 * 60 * 1000;
const FIXED_RANGES: CpiRange[] = [
  { id: "1y", label: "1 year", months: 12 },
  { id: "5y", label: "5 years", months: 60 },
  { id: "10y", label: "10 years", months: 120 },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type BlsRow = {
  year: string;
  period: string;
  value: string;
};

type BlsSeries = {
  seriesID: string;
  data: BlsRow[];
};

export function monthKey(year: number, month: number): number {
  return year * 12 + (month - 1);
}

export function monthLabel(year: number, month: number): string {
  return `${MONTHS[month - 1]} ${year}`;
}

export function pctChange(cur: number, base: number | undefined): number | null {
  if (base === undefined || base <= 0) return null;
  return ((cur - base) / base) * 100;
}

export function fmtPct(val: number | null): string {
  if (val === null) return "n/a";
  const rnd = Math.round(val * 10) / 10;
  const clean = Object.is(rnd, -0) ? 0 : rnd;
  const sign = clean > 0 ? "+" : "";
  return `${sign}${clean.toFixed(1)}%`;
}

export function fmtAbs(val: number | null): string {
  if (val === null) return "n/a";
  const rnd = Math.round(Math.abs(val) * 10) / 10;
  return `${rnd.toFixed(1)}%`;
}

export function hundredNow(chg: number): string {
  return `$${(100 + chg).toFixed(2)}`;
}

export function dirOf(chg: number | null): CpiDir {
  if (chg === null) return "none";
  const rnd = Math.round(chg * 10) / 10;
  if (rnd >= 0.5) return "up";
  if (rnd <= -0.5) return "down";
  return "flat";
}

export function parseBls(json: unknown): CpiMap | null {
  const body = json as { Results?: { series?: BlsSeries[] } } | null;
  const list = body?.Results?.series;
  if (!Array.isArray(list)) return null;

  const map: CpiMap = {};
  for (const ser of list) {
    if (!ser || !Array.isArray(ser.data)) continue;
    const pts: CpiPt[] = [];
    for (const row of ser.data) {
      const isMonth = /^M(0[1-9]|1[0-2])$/.test(row.period);
      const isNum = /^\d+(\.\d+)?$/.test(row.value);
      if (!isMonth || !isNum) continue;
      const year = Number(row.year);
      const month = Number(row.period.slice(1));
      pts.push({
        year,
        month,
        label: monthLabel(year, month),
        value: Number(row.value),
      });
    }
    pts.sort((a, b) => monthKey(a.year, a.month) - monthKey(b.year, b.month));
    if (pts.length > 0) map[ser.seriesID] = pts;
  }
  return Object.keys(map).length > 0 ? map : null;
}

export function sampleMap(): CpiMap {
  const map: CpiMap = {};
  const baseKey = monthKey(CPI_SAMPLE_START.year, CPI_SAMPLE_START.month);
  for (const cat of CPI_CATS) {
    const vals = CPI_SAMPLE_VALS[cat.seriesId] ?? [];
    const pts: CpiPt[] = [];
    vals.forEach((val, idx) => {
      if (val === null) return;
      const key = baseKey + idx;
      const year = Math.floor(key / 12);
      const month = (key % 12) + 1;
      pts.push({ year, month, label: monthLabel(year, month), value: val });
    });
    map[cat.seriesId] = pts;
  }
  return map;
}

export function windowSlots(pts: CpiPt[], months = 12): CpiSlot[] {
  if (pts.length === 0) return [];
  const last = pts[pts.length - 1];
  const endKey = monthKey(last.year, last.month);
  const slots: CpiSlot[] = [];
  for (let off = months - 1; off >= 0; off -= 1) {
    const key = endKey - off;
    const year = Math.floor(key / 12);
    const month = (key % 12) + 1;
    const hit = pts.find((p) => monthKey(p.year, p.month) === key);
    slots.push({ year, month, label: monthLabel(year, month), pt: hit ?? null });
  }
  return slots;
}

export function spanMonths(pts: CpiPt[]): number {
  if (pts.length === 0) return 0;
  const first = pts[0];
  const last = pts[pts.length - 1];
  return monthKey(last.year, last.month) - monthKey(first.year, first.month) + 1;
}

export function rangeOptions(span: number): CpiRange[] {
  const fits = FIXED_RANGES.filter((opt) => opt.months <= span);
  const top = fits.length > 0 ? fits[fits.length - 1].months : 0;
  if (span > top) fits.push({ id: "max", label: "Max", months: span });
  return fits;
}

export function nearestFilled(slots: CpiSlot[], idx: number): number {
  if (slots.length === 0) return 0;
  const safe = Math.min(Math.max(idx, 0), slots.length - 1);
  for (let gap = 0; gap < slots.length; gap += 1) {
    if (slots[safe - gap]?.pt) return safe - gap;
    if (slots[safe + gap]?.pt) return safe + gap;
  }
  return safe;
}

export function stepFilled(slots: CpiSlot[], idx: number, dir: 1 | -1): number {
  for (let cur = idx + dir; cur >= 0 && cur < slots.length; cur += dir) {
    if (slots[cur].pt) return cur;
  }
  return idx;
}

function isValidMap(val: unknown): val is CpiMap {
  if (val === null || typeof val !== "object") return false;
  const lists = Object.values(val as Record<string, unknown>);
  if (lists.length === 0) return false;
  return lists.every(
    (list) =>
      Array.isArray(list) &&
      list.every(
        (p) =>
          p !== null &&
          typeof p === "object" &&
          typeof (p as CpiPt).year === "number" &&
          typeof (p as CpiPt).month === "number" &&
          typeof (p as CpiPt).value === "number"
      )
  );
}

async function loadCache(): Promise<{ map: CpiMap; savedAt: number } | null> {
  try {
    const raw = await AsyncStorage.getItem(CPI_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { map?: unknown; savedAt?: unknown };
    if (typeof parsed.savedAt !== "number") return null;
    if (!isValidMap(parsed.map)) return null;
    return { map: parsed.map, savedAt: parsed.savedAt };
  } catch {
    return null;
  }
}

async function saveCache(map: CpiMap, savedAt: number): Promise<void> {
  try {
    await AsyncStorage.setItem(CPI_CACHE_KEY, JSON.stringify({ savedAt, map }));
  } catch {
    return;
  }
}

async function fetchChunk(start: number, end: number): Promise<CpiMap> {
  const apiKey = process.env.EXPO_PUBLIC_BLS_API_KEY;
  const body: Record<string, unknown> = {
    seriesid: CPI_CATS.map((cat) => cat.seriesId),
    startyear: String(start),
    endyear: String(end),
  };
  if (apiKey) body.registrationkey = apiKey;

  const res = await fetch(apiKey ? BLS_URL_V2 : BLS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`BLS error ${res.status}`);

  const map = parseBls(await res.json());
  if (!map) throw new Error("Empty BLS response");
  return map;
}

function mergeMaps(maps: CpiMap[]): CpiMap {
  const out: CpiMap = {};
  for (const map of maps) {
    for (const [id, pts] of Object.entries(map)) {
      out[id] = [...(out[id] ?? []), ...pts];
    }
  }
  for (const id of Object.keys(out)) {
    const seen = new Set<number>();
    const uniq = out[id].filter((p) => {
      const key = monthKey(p.year, p.month);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    out[id] = uniq.sort((a, b) => monthKey(a.year, a.month) - monthKey(b.year, b.month));
  }
  return out;
}

async function fetchLive(): Promise<CpiMap> {
  const year = new Date().getFullYear();
  const [recent, older] = await Promise.allSettled([
    fetchChunk(year - 9, year),
    fetchChunk(year - 19, year - 10),
  ]);
  if (recent.status === "rejected") throw recent.reason;
  const maps = [recent.value];
  if (older.status === "fulfilled") maps.push(older.value);
  return mergeMaps(maps);
}

export async function fetchCpi(force = false): Promise<CpiResult> {
  const cached = await loadCache();
  const age = cached ? Date.now() - cached.savedAt : Infinity;
  if (cached && !force && age < FRESH_MS) {
    return { map: cached.map, origin: "live", savedAt: cached.savedAt };
  }

  try {
    const map = await fetchLive();
    const savedAt = Date.now();
    await saveCache(map, savedAt);
    return { map, origin: "live", savedAt };
  } catch {
    if (cached) return { map: cached.map, origin: "cache", savedAt: cached.savedAt };
    return { map: sampleMap(), origin: "sample" };
  }
}
