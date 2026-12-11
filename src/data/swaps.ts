import {
  GEORGIA_PRODUCE,
  getCurrentMonth,
  getSeasonState,
  matchProduce,
} from "@/data/georgiaCalendar";
import type {
  PriceInfo,
  ProduceCategory,
  ProduceEntry,
  ProduceScope,
  RecallItem,
  SwapGroup,
  SwapOption,
} from "@/types";

const STOP_WORDS = new Set([
  "fresh",
  "organic",
  "whole",
  "sweet",
  "green",
  "local",
  "baby",
  "mixed",
  "large",
  "small",
  "blend",
  "frozen",
  "great",
  "value",
]);

function stemToken(word: string): string {
  if (word.endsWith("berries")) return word.slice(0, -3);
  if (word.endsWith("tomatoes") || word.endsWith("potatoes")) return word.slice(0, -2);
  if (word.endsWith("peaches")) return word.slice(0, -2);
  if (word.endsWith("s") && word.length > 4) return word.slice(0, -1);
  return word;
}

function extractTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w))
    .map(stemToken);
}

export function findMatchingRecall(
  itemName: string,
  recalls: RecallItem[]
): RecallItem | undefined {
  const tokens = extractTokens(itemName);
  if (!tokens.length) return undefined;

  return recalls.find((recall) => {
    const title = recall.title.toLowerCase();
    return tokens.some((token) => title.includes(token));
  });
}

const homeScope: ProduceScope = { produce: GEORGIA_PRODUCE, stateCode: "GA" };

const CATEGORY_FALLBACKS: Record<ProduceCategory, ProduceCategory[]> = {
  berry: ["berry", "citrus", "pome"],
  stone_fruit: ["stone_fruit", "citrus", "pome"],
  citrus: ["citrus", "pome"],
  pome: ["pome", "citrus"],
  salad_veg: ["salad_veg", "root", "cruciferous", "leafy"],
  sweet_veg: ["sweet_veg", "root", "cruciferous"],
  squash: ["squash", "root"],
  root: ["root", "squash"],
  leafy: ["leafy", "cruciferous"],
  cruciferous: ["cruciferous", "leafy"],
  allium: ["allium", "root", "cruciferous"],
  nut: ["nut", "root", "citrus"],
};

export function getSwapOptionsForProduce(
  entry: ProduceEntry,
  month: number,
  recalls: RecallItem[],
  prices: Record<string, PriceInfo>,
  scope: ProduceScope = homeScope
): SwapOption[] {
  const categoryOrder = CATEGORY_FALLBACKS[entry.category];

  const available = scope.produce.filter((candidate) => {
    if (candidate.id === entry.id) return false;
    const state = getSeasonState(candidate, month);
    if (state !== "peak" && state !== "in_season") return false;
    if (findMatchingRecall(candidate.name, recalls)) return false;
    return true;
  });

  available.sort((a, b) => {
    const rankA = categoryOrder.indexOf(a.category);
    const rankB = categoryOrder.indexOf(b.category);
    const catA = rankA === -1 ? 99 : rankA;
    const catB = rankB === -1 ? 99 : rankB;
    if (catA !== catB) return catA - catB;

    const stateA = getSeasonState(a, month) === "peak" ? 0 : 1;
    const stateB = getSeasonState(b, month) === "peak" ? 0 : 1;
    if (stateA !== stateB) return stateA - stateB;

    const priceA = a.blsSeriesId ? (prices[a.blsSeriesId]?.price ?? 99) : 99;
    const priceB = b.blsSeriesId ? (prices[b.blsSeriesId]?.price ?? 99) : 99;
    return priceA - priceB;
  });

  return available.slice(0, 3).map((candidate) => {
    const state = getSeasonState(candidate, month);
    const price = candidate.blsSeriesId ? prices[candidate.blsSeriesId] : undefined;
    return {
      name: candidate.name,
      tag: state === "peak" ? `Peak in ${scope.stateCode}` : "In season",
      note: candidate.swapNote,
      priceLabel: price?.label,
    };
  });
}

function getTopPeakOptions(
  month: number,
  recalls: RecallItem[],
  prices: Record<string, PriceInfo>,
  scope: ProduceScope = homeScope
): SwapOption[] {
  return scope.produce.filter(
    (p) => getSeasonState(p, month) === "peak" && !findMatchingRecall(p.name, recalls)
  )
    .slice(0, 3)
    .map((p) => ({
      name: p.name,
      tag: `Peak in ${scope.stateCode}`,
      note: p.swapNote,
      priceLabel: p.blsSeriesId ? prices[p.blsSeriesId]?.label : undefined,
    }));
}

export function getRecallSwapOptions(
  recall: RecallItem,
  month = getCurrentMonth(),
  recalls: RecallItem[] = [],
  prices: Record<string, PriceInfo> = {},
  scope: ProduceScope = homeScope
): SwapOption[] {
  const matched = matchProduce(recall.title, scope.produce);
  if (matched) {
    return getSwapOptionsForProduce(matched, month, recalls, prices, scope);
  }

  const text = `${recall.title} ${recall.productDescription}`.toLowerCase();
  if (/(tea|coffee|drink|beverage|juice)/.test(text)) {
    return [
      { name: "Herbal peppermint tea", tag: "Safe pick", note: "Single-herb caffeine-free brew." },
      { name: "Chamomile tea", tag: "Safe pick", note: "Light floral cup." },
    ];
  }
  if (/(milk|cheese|yogurt|dairy|butter|cream)/.test(text)) {
    return [
      { name: "Oat milk", tag: "Dairy-free", note: "Neutral flavor for coffee and baking." },
      { name: "Almond yogurt", tag: "Dairy-free", note: "Smooth texture for bowls." },
    ];
  }

  return getTopPeakOptions(month, recalls, prices, scope);
}

export function getSwapGroup(
  item: string,
  recalls: RecallItem[],
  prices: Record<string, PriceInfo>,
  month = getCurrentMonth(),
  scope: ProduceScope = homeScope
): SwapGroup {
  const exactRecall = recalls.find((r) => r.title === item);
  const matchedProduce = matchProduce(item, scope.produce);
  const priceLabel = matchedProduce?.blsSeriesId
    ? prices[matchedProduce.blsSeriesId]?.label
    : undefined;

  if (exactRecall) {
    return {
      item: exactRecall.title,
      status: "Recalled",
      priceLabel,
      options: getRecallSwapOptions(exactRecall, month, recalls, prices, scope),
    };
  }

  const itemRecall = findMatchingRecall(item, recalls);
  if (itemRecall) {
    return {
      item,
      status: "Recalled",
      priceLabel,
      options: getRecallSwapOptions(itemRecall, month, recalls, prices, scope),
    };
  }

  if (matchedProduce) {
    const state = getSeasonState(matchedProduce, month);
    const statusLabel = {
      peak: `Peak in ${scope.stateCode}`,
      in_season: "In season",
      ending_soon: "Ending soon",
      out_of_season: "Out of season",
    }[state];

    return {
      item: matchedProduce.name,
      status: statusLabel,
      priceLabel,
      options: getSwapOptionsForProduce(matchedProduce, month, recalls, prices, scope),
    };
  }

  return {
    item,
    status: "Swap",
    options: getTopPeakOptions(month, recalls, prices, scope),
  };
}
