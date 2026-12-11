import {
  GEORGIA_PRODUCE,
  MONTH_NAMES,
  MONTH_SHORT,
  getCurrentMonth,
} from "@/data/georgiaCalendar";
import type { ProduceEntry } from "@/types";

export type RegionId =
  | "southeast"
  | "northeast"
  | "midwest"
  | "southwest"
  | "mountain"
  | "northwest"
  | "california";

type RegionInfo = {
  id: RegionId;
  name: string;
  tag: string;
  inTag: string;
};

export const REGIONS: Record<RegionId, RegionInfo> = {
  southeast: {
    id: "southeast",
    name: "Southeast",
    tag: "Southeast",
    inTag: "the Southeast",
  },
  northeast: {
    id: "northeast",
    name: "Northeast and Mid-Atlantic",
    tag: "Northeast",
    inTag: "the Northeast",
  },
  midwest: {
    id: "midwest",
    name: "Midwest",
    tag: "Midwest",
    inTag: "the Midwest",
  },
  southwest: {
    id: "southwest",
    name: "Southwest",
    tag: "Southwest",
    inTag: "the Southwest",
  },
  mountain: {
    id: "mountain",
    name: "Mountain West",
    tag: "Mountain West",
    inTag: "the Mountain West",
  },
  northwest: {
    id: "northwest",
    name: "Pacific Northwest",
    tag: "Pacific Northwest",
    inTag: "the Pacific Northwest",
  },
  california: {
    id: "california",
    name: "California",
    tag: "California",
    inTag: "California",
  },
};

export type StateInfo = {
  code: string;
  name: string;
  region: RegionId;
};

const STATE_ROWS: [string, string, RegionId][] = [
  ["AL", "Alabama", "southeast"],
  ["AZ", "Arizona", "southwest"],
  ["AR", "Arkansas", "southeast"],
  ["CA", "California", "california"],
  ["CO", "Colorado", "mountain"],
  ["CT", "Connecticut", "northeast"],
  ["DE", "Delaware", "northeast"],
  ["DC", "District of Columbia", "northeast"],
  ["GA", "Georgia", "southeast"],
  ["ID", "Idaho", "mountain"],
  ["IL", "Illinois", "midwest"],
  ["IN", "Indiana", "midwest"],
  ["IA", "Iowa", "midwest"],
  ["KS", "Kansas", "midwest"],
  ["KY", "Kentucky", "midwest"],
  ["LA", "Louisiana", "southeast"],
  ["ME", "Maine", "northeast"],
  ["MD", "Maryland", "northeast"],
  ["MA", "Massachusetts", "northeast"],
  ["MI", "Michigan", "midwest"],
  ["MN", "Minnesota", "midwest"],
  ["MS", "Mississippi", "southeast"],
  ["MO", "Missouri", "midwest"],
  ["MT", "Montana", "mountain"],
  ["NE", "Nebraska", "midwest"],
  ["NV", "Nevada", "southwest"],
  ["NH", "New Hampshire", "northeast"],
  ["NJ", "New Jersey", "northeast"],
  ["NM", "New Mexico", "southwest"],
  ["NY", "New York", "northeast"],
  ["NC", "North Carolina", "southeast"],
  ["ND", "North Dakota", "midwest"],
  ["OH", "Ohio", "midwest"],
  ["OK", "Oklahoma", "southwest"],
  ["OR", "Oregon", "northwest"],
  ["PA", "Pennsylvania", "northeast"],
  ["RI", "Rhode Island", "northeast"],
  ["SC", "South Carolina", "southeast"],
  ["SD", "South Dakota", "midwest"],
  ["TN", "Tennessee", "southeast"],
  ["TX", "Texas", "southwest"],
  ["UT", "Utah", "mountain"],
  ["VT", "Vermont", "northeast"],
  ["VA", "Virginia", "northeast"],
  ["WA", "Washington", "northwest"],
  ["WV", "West Virginia", "northeast"],
  ["WI", "Wisconsin", "midwest"],
  ["WY", "Wyoming", "mountain"],
];

export const STATES: StateInfo[] = STATE_ROWS.map(([code, name, region]) => ({
  code,
  name,
  region,
}));

export const MISSING_STATES_NOTE = "Florida, Alaska and Hawaii aren't available yet.";

export function stateInfo(code: string): StateInfo | undefined {
  return STATES.find((st) => st.code === code);
}

type Cal = {
  months?: number[];
  peakMonths?: number[];
  note?: string;
} | null;

type CalTable = Record<string, Cal | undefined>;

function cal(months: number[], peakMonths: number[]): Cal {
  return { months, peakMonths };
}

const shippedCitrus: CalTable = {
  "satsuma-mandarins": { note: "Winter citrus, shipped in" },
  grapefruit: { note: "Winter citrus, shipped in" },
};

const coolCal: CalTable = {
  ...shippedCitrus,
  "collard-greens": cal([6, 7, 8, 9, 10, 11], [10, 11]),
  kale: cal([6, 7, 8, 9, 10, 11, 12], [10, 11]),
  "turnip-greens": cal([5, 6, 9, 10, 11], [6, 10]),
  spinach: cal([4, 5, 6, 9, 10, 11], [5, 10]),
  cabbage: cal([6, 7, 8, 9, 10, 11], [9, 10]),
  broccoli: cal([6, 7, 9, 10, 11], [6, 10]),
  carrots: cal([6, 7, 8, 9, 10, 11], [9, 10]),
  "sweet-potatoes": cal([9, 10, 11, 12], [10, 11]),
  potatoes: cal([7, 8, 9, 10, 11], [9, 10]),
  "butternut-squash": cal([9, 10, 11, 12], [10, 11]),
  "acorn-squash": cal([9, 10, 11], [10]),
  pecans: null,
  strawberries: cal([5, 6, 7], [6]),
  blueberries: cal([6, 7, 8], [7]),
  "fresh-peaches": cal([7, 8, 9], [8]),
  tomatoes: cal([7, 8, 9, 10], [8, 9]),
  "sweet-corn": cal([7, 8, 9], [8]),
  cucumbers: cal([6, 7, 8, 9], [7, 8]),
  "bell-peppers": cal([7, 8, 9, 10], [8, 9]),
  "green-beans": cal([6, 7, 8, 9], [7, 8]),
  watermelon: cal([7, 8, 9], [8]),
  "vidalia-onions": null,
  "romaine-lettuce": cal([5, 6, 7, 9, 10], [6, 10]),
  apples: cal([8, 9, 10, 11, 12], [9, 10]),
  pears: cal([8, 9, 10, 11], [9, 10]),
};

const midwestCal: CalTable = {
  ...coolCal,
  cabbage: cal([6, 7, 8, 9, 10, 11], [8, 9, 10]),
  carrots: cal([6, 7, 8, 9, 10, 11], [8, 9, 10]),
  "sweet-potatoes": cal([9, 10, 11], [10]),
  blueberries: cal([7, 8, 9], [8]),
  apples: cal([8, 9, 10, 11], [9, 10]),
  pears: cal([8, 9, 10], [9]),
};

const mountainCal: CalTable = {
  ...coolCal,
  "collard-greens": cal([6, 7, 8, 9, 10], [9, 10]),
  kale: cal([6, 7, 8, 9, 10, 11], [9, 10]),
  "turnip-greens": null,
  spinach: cal([4, 5, 6, 9, 10], [5, 10]),
  cabbage: cal([7, 8, 9, 10], [9]),
  broccoli: cal([7, 8, 9, 10], [8, 9]),
  carrots: cal([7, 8, 9, 10, 11], [9, 10]),
  "sweet-potatoes": null,
  potatoes: cal([8, 9, 10, 11], [9, 10]),
  "butternut-squash": cal([9, 10, 11], [10]),
  "acorn-squash": cal([9, 10], [10]),
  strawberries: cal([6, 7], [6]),
  blueberries: null,
  tomatoes: cal([7, 8, 9], [8, 9]),
  cucumbers: cal([7, 8, 9], [8]),
  "bell-peppers": cal([8, 9, 10], [9]),
  "green-beans": cal([7, 8, 9], [8]),
  watermelon: null,
  "romaine-lettuce": cal([6, 7, 9, 10], [6, 10]),
  apples: cal([8, 9, 10, 11], [9, 10]),
  pears: cal([8, 9, 10], [9]),
};

const northwestCal: CalTable = {
  ...coolCal,
  "collard-greens": cal([5, 6, 7, 8, 9, 10, 11], [9, 10]),
  kale: cal([5, 6, 7, 8, 9, 10, 11, 12], [10, 11]),
  "turnip-greens": null,
  spinach: cal([3, 4, 5, 6, 9, 10, 11], [4, 5, 10]),
  cabbage: cal([6, 7, 8, 9, 10, 11, 12], [9, 10]),
  broccoli: cal([6, 7, 8, 9, 10, 11], [7, 8, 9]),
  carrots: cal([6, 7, 8, 9, 10, 11, 12], [9, 10]),
  "sweet-potatoes": null,
  blueberries: cal([6, 7, 8, 9], [7, 8]),
  watermelon: null,
  "romaine-lettuce": cal([5, 6, 7, 9, 10], [6, 9]),
  apples: cal([8, 9, 10, 11, 12], [9, 10]),
  pears: cal([8, 9, 10, 11, 12], [9, 10]),
};

const southwestCal: CalTable = {
  "collard-greens": cal([10, 11, 12, 1, 2, 3, 4], [11, 12, 1, 2]),
  kale: cal([10, 11, 12, 1, 2, 3, 4], [11, 12, 1, 2]),
  "turnip-greens": cal([10, 11, 12, 1, 2, 3], [11, 12, 1]),
  spinach: cal([10, 11, 12, 1, 2, 3, 4], [11, 12, 1, 2]),
  cabbage: cal([10, 11, 12, 1, 2, 3, 4, 5], [11, 12, 1, 2]),
  broccoli: cal([10, 11, 12, 1, 2, 3], [11, 12, 1, 2]),
  carrots: cal([10, 11, 12, 1, 2, 3, 4], [12, 1, 2]),
  "sweet-potatoes": cal([8, 9, 10, 11, 12], [9, 10, 11]),
  potatoes: cal([4, 5, 6, 7, 8, 9, 10], [5, 6]),
  "butternut-squash": cal([9, 10, 11, 12], [10, 11]),
  "acorn-squash": cal([9, 10, 11, 12], [10, 11]),
  pecans: cal([10, 11, 12], [11, 12]),
  strawberries: cal([2, 3, 4, 5], [3, 4]),
  blueberries: cal([4, 5, 6], [5]),
  "fresh-peaches": cal([5, 6, 7, 8], [6, 7]),
  tomatoes: cal([5, 6, 7, 8, 9, 10], [6, 7]),
  "sweet-corn": cal([5, 6, 7], [6]),
  cucumbers: cal([4, 5, 6, 7, 8, 9, 10], [5, 6]),
  "bell-peppers": cal([5, 6, 7, 8, 9, 10], [6, 7, 8]),
  "green-beans": cal([4, 5, 6, 7, 8, 9, 10, 11], [5, 6]),
  watermelon: cal([5, 6, 7, 8, 9], [6, 7, 8]),
  "vidalia-onions": null,
  "romaine-lettuce": cal([10, 11, 12, 1, 2, 3], [11, 12, 1, 2]),
  apples: cal([8, 9, 10], [9]),
  pears: null,
};

const californiaCal: CalTable = {
  "collard-greens": cal([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [11, 12, 1, 2]),
  kale: cal([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [11, 12, 1, 2, 3]),
  "turnip-greens": null,
  spinach: cal([3, 4, 5, 6, 9, 10, 11], [4, 5, 10]),
  cabbage: cal([1, 2, 3, 4, 5, 6, 9, 10, 11, 12], [4, 5, 10, 11]),
  broccoli: cal([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [4, 5, 6, 10, 11]),
  carrots: cal([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [11, 12, 1]),
  "sweet-potatoes": cal([9, 10, 11, 12], [10, 11]),
  potatoes: cal([4, 5, 6, 7, 8, 9, 10], [6, 7]),
  "butternut-squash": cal([9, 10, 11, 12], [10, 11]),
  "acorn-squash": cal([9, 10, 11, 12], [10, 11]),
  pecans: null,
  strawberries: cal([3, 4, 5, 6, 7, 8, 9, 10], [4, 5, 6, 7]),
  blueberries: cal([4, 5, 6, 7, 8], [5, 6]),
  "fresh-peaches": cal([5, 6, 7, 8, 9], [6, 7, 8]),
  tomatoes: cal([6, 7, 8, 9, 10, 11], [7, 8, 9]),
  "sweet-corn": cal([5, 6, 7, 8, 9, 10], [6, 7, 8]),
  cucumbers: cal([5, 6, 7, 8, 9, 10], [6, 7, 8]),
  "bell-peppers": cal([6, 7, 8, 9, 10, 11], [8, 9, 10]),
  "green-beans": cal([5, 6, 7, 8, 9, 10], [6, 7, 8]),
  watermelon: cal([6, 7, 8, 9], [7, 8]),
  "vidalia-onions": null,
  "romaine-lettuce": cal([3, 4, 5, 6, 7, 8, 9, 10, 11], [5, 6, 9, 10]),
  apples: cal([8, 9, 10, 11], [9, 10]),
  pears: cal([8, 9, 10], [9]),
};

const REGION_CAL: Record<RegionId, CalTable> = {
  southeast: {},
  northeast: coolCal,
  midwest: midwestCal,
  southwest: southwestCal,
  mountain: mountainCal,
  northwest: northwestCal,
  california: californiaCal,
};

type Extra = {
  entry: ProduceEntry;
  cal: Partial<Record<RegionId, Cal>>;
};

const EXTRAS: Extra[] = [
  {
    entry: {
      id: "pumpkins",
      name: "Pumpkins",
      aliases: ["pumpkin", "sugar pumpkin"],
      icon: "root",
      category: "squash",
      months: [9, 10, 11],
      peakMonths: [10],
      note: "Fall harvest",
      swapNote: "Roast, puree or bake into pies and soups.",
    },
    cal: {
      southeast: cal([9, 10, 11], [10]),
      northeast: cal([9, 10, 11], [10]),
      midwest: cal([9, 10, 11], [10]),
      southwest: cal([9, 10, 11], [10]),
      mountain: cal([9, 10, 11], [10]),
      northwest: cal([9, 10, 11], [10]),
      california: cal([9, 10, 11], [10]),
    },
  },
  {
    entry: {
      id: "zucchini",
      name: "Zucchini",
      aliases: ["summer squash", "courgette"],
      icon: "root",
      category: "squash",
      months: [6, 7, 8, 9],
      peakMonths: [7, 8],
      note: "Summer squash season",
      swapNote: "Mild and quick to cook.",
    },
    cal: {
      southeast: cal([5, 6, 7, 8, 9], [6, 7]),
      northeast: cal([6, 7, 8, 9], [7, 8]),
      midwest: cal([6, 7, 8, 9], [7, 8]),
      southwest: cal([4, 5, 6, 7, 8, 9, 10], [5, 6]),
      mountain: cal([7, 8, 9], [8]),
      northwest: cal([7, 8, 9], [8]),
      california: cal([4, 5, 6, 7, 8, 9, 10], [6, 7, 8]),
    },
  },
  {
    entry: {
      id: "asparagus",
      name: "Asparagus",
      aliases: ["asparagus spears"],
      icon: "leaf",
      category: "sweet_veg",
      months: [4, 5, 6],
      peakMonths: [5],
      note: "Early spring spears",
      swapNote: "Tender and quick to roast or steam.",
    },
    cal: {
      southeast: cal([3, 4, 5], [4]),
      northeast: cal([4, 5, 6], [5]),
      midwest: cal([4, 5, 6], [5]),
      southwest: cal([3, 4, 5], [4]),
      mountain: cal([4, 5, 6], [5]),
      northwest: cal([4, 5, 6], [5]),
      california: cal([2, 3, 4, 5], [3, 4]),
    },
  },
  {
    entry: {
      id: "cherries",
      name: "Cherries",
      aliases: ["cherry", "sweet cherries", "tart cherries"],
      icon: "fruit",
      category: "stone_fruit",
      months: [6, 7],
      peakMonths: [7],
      note: "Short early-summer crop",
      swapNote: "Sweet, juicy snacking fruit.",
    },
    cal: {
      northeast: cal([6, 7], [7]),
      midwest: cal([6, 7], [7]),
      mountain: cal([7, 8], [7]),
      northwest: cal([6, 7, 8], [6, 7]),
      california: cal([5, 6], [5, 6]),
    },
  },
  {
    entry: {
      id: "cranberries",
      name: "Cranberries",
      aliases: ["cranberry", "fresh cranberries"],
      icon: "fruit",
      category: "berry",
      months: [10, 11, 12],
      peakMonths: [10, 11],
      note: "Fall bog harvest",
      swapNote: "Tart berries for sauces and baking.",
    },
    cal: {
      northeast: cal([10, 11, 12], [10, 11]),
      midwest: cal([10, 11, 12], [10, 11]),
      northwest: cal([10, 11], [10]),
    },
  },
];

function localize(note: string, label: string, inLabel: string): string {
  if (label === "Georgia") return note;
  return note.replace("in Georgia", `in ${inLabel}`).replace(/(South |North )?Georgia/g, label);
}

function build(info: StateInfo): ProduceEntry[] {
  const region = REGIONS[info.region];
  const label = info.region === "southeast" ? info.name : region.tag;
  const inLabel = info.region === "southeast" ? info.name : region.inTag;
  const table = REGION_CAL[info.region];
  const out: ProduceEntry[] = [];

  for (const base of GEORGIA_PRODUCE) {
    if (info.code !== "GA" && base.id === "vidalia-onions") continue;
    const over = table[base.id];
    if (over === null) continue;
    out.push({
      ...base,
      months: over?.months ?? base.months,
      peakMonths: over?.peakMonths ?? base.peakMonths,
      note: localize(over?.note ?? base.note, label, inLabel),
    });
  }

  for (const extra of EXTRAS) {
    const over = extra.cal[info.region];
    if (!over) continue;
    out.push({
      ...extra.entry,
      months: over.months ?? extra.entry.months,
      peakMonths: over.peakMonths ?? extra.entry.peakMonths,
      note: over.note ?? extra.entry.note,
    });
  }

  return out;
}

const listCache = new Map<string, ProduceEntry[]>();

export function produceFor(stateCode: string): ProduceEntry[] {
  const info = stateInfo(stateCode) ?? STATES.find((st) => st.code === "GA");
  if (!info) return GEORGIA_PRODUCE;
  const hit = listCache.get(info.code);
  if (hit) return hit;
  const fresh = build(info);
  listCache.set(info.code, fresh);
  return fresh;
}

export function getRegionHeader(month = getCurrentMonth(), stateCode = "GA") {
  const info = stateInfo(stateCode) ?? STATES.find((st) => st.code === "GA");
  const name = info?.name ?? "Georgia";
  const regionId: RegionId = info?.region ?? "southeast";
  return {
    state: name,
    stateCode: info?.code ?? "GA",
    regionId,
    regionName: REGIONS[regionId].name,
    month,
    monthName: MONTH_NAMES[month - 1] ?? "December",
    chipLabel: `${name}, ${MONTH_SHORT[month - 1] ?? "Dec"}`,
  };
}
