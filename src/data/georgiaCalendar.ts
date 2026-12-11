import type { ProduceEntry, SeasonState } from "@/types";

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function getCurrentMonth(): number {
  return new Date().getMonth() + 1;
}

export const GEORGIA_PRODUCE: ProduceEntry[] = [
  {
    id: "satsuma-mandarins",
    name: "Satsuma mandarins",
    aliases: ["satsuma", "satsumas", "mandarin", "mandarins", "clementine", "tangerine"],
    icon: "fruit",
    category: "citrus",
    months: [10, 11, 12, 1],
    peakMonths: [11, 12],
    note: "South Georgia winter citrus",
    swapNote: "Sweet, easy-peel winter fruit.",
  },
  {
    id: "grapefruit",
    name: "Grapefruit",
    aliases: ["grapefruits", "ruby red grapefruit"],
    icon: "fruit",
    category: "citrus",
    months: [11, 12, 1, 2],
    peakMonths: [12, 1],
    note: "Georgia winter citrus",
    swapNote: "Bright tart sweetness for breakfasts and salads.",
    blsSeriesId: "APU0300711411",
  },
  {
    id: "navel-oranges",
    name: "Navel oranges",
    aliases: ["orange", "oranges"],
    icon: "fruit",
    category: "citrus",
    months: [11, 12, 1, 2, 3],
    peakMonths: [12, 1],
    note: "Winter citrus season",
    swapNote: "Sweet slices for snacks, salads, and baking.",
    blsSeriesId: "APU0300711311",
  },
  {
    id: "lemons",
    name: "Lemons",
    aliases: ["lemon"],
    icon: "fruit",
    category: "citrus",
    months: [11, 12, 1, 2, 3],
    peakMonths: [12, 1],
    note: "Winter citrus harvest",
    swapNote: "Bright acidity for dressings and cooking.",
    blsSeriesId: "APU0300711412",
  },
  {
    id: "collard-greens",
    name: "Collard greens",
    aliases: ["collards", "collard"],
    icon: "leaf",
    category: "leafy",
    months: [10, 11, 12, 1, 2, 3, 4, 5, 6],
    peakMonths: [11, 12, 1, 2],
    note: "Georgia fields, sweeter after frost",
    swapNote: "Hearty local greens for braising or wraps.",
  },
  {
    id: "kale",
    name: "Kale",
    aliases: ["lacinato kale", "curly kale"],
    icon: "leaf",
    category: "leafy",
    months: [10, 11, 12, 1, 2, 3, 4],
    peakMonths: [11, 12, 1, 2],
    note: "Cool-season Georgia harvest",
    swapNote: "Holds crisp texture in winter salads and soups.",
  },
  {
    id: "turnip-greens",
    name: "Turnip greens",
    aliases: ["turnips", "turnip"],
    icon: "leaf",
    category: "leafy",
    months: [10, 11, 12, 1, 2, 3, 4],
    peakMonths: [11, 12, 1],
    note: "Plentiful Georgia winter crop",
    swapNote: "Tender greens when sauteed or braised.",
  },
  {
    id: "spinach",
    name: "Spinach",
    aliases: ["baby spinach"],
    icon: "leaf",
    category: "leafy",
    months: [3, 4, 5, 10, 11, 12],
    peakMonths: [4, 11, 12],
    note: "Cool-season local harvest",
    swapNote: "Mild, tender leaves for salads and pastas.",
  },
  {
    id: "cabbage",
    name: "Cabbage",
    aliases: ["green cabbage", "red cabbage"],
    icon: "leaf",
    category: "cruciferous",
    months: [5, 6, 7, 8, 9, 11, 12, 1, 2],
    peakMonths: [5, 6, 11, 12, 1],
    note: "Georgia cool-season crop",
    swapNote: "Crisp shred for slaws, tacos, and roasting.",
  },
  {
    id: "broccoli",
    name: "Broccoli",
    aliases: ["broccoli florets"],
    icon: "leaf",
    category: "cruciferous",
    months: [10, 11, 12, 1, 2, 3],
    peakMonths: [11, 12, 1, 2],
    note: "Georgia winter harvest",
    swapNote: "Great roasted, steamed, or in grain bowls.",
  },
  {
    id: "carrots",
    name: "Carrots",
    aliases: ["carrot", "baby carrots"],
    icon: "root",
    category: "root",
    months: [3, 4, 10, 11, 12],
    peakMonths: [11, 12],
    note: "Cool-season Georgia roots",
    swapNote: "Crisp raw crunch or sweet roasted side.",
  },
  {
    id: "sweet-potatoes",
    name: "Sweet potatoes",
    aliases: ["sweet potato", "yam", "yams"],
    icon: "root",
    category: "root",
    months: [8, 9, 10, 11, 12, 1],
    peakMonths: [9, 10, 11, 12],
    note: "Georgia harvest and cured storage",
    swapNote: "Naturally sweet for roasting, mashing, and soups.",
  },
  {
    id: "potatoes",
    name: "Potatoes",
    aliases: ["potato", "russet", "yukon gold", "white potatoes"],
    icon: "root",
    category: "root",
    months: [5, 6, 7, 8, 9, 10, 11, 12, 1],
    peakMonths: [6, 7, 10, 11],
    note: "Storage and winter staples",
    swapNote: "Hearty base for roasting, mashing, and soups.",
    blsSeriesId: "APU0300712112",
  },
  {
    id: "butternut-squash",
    name: "Butternut squash",
    aliases: ["butternut"],
    icon: "root",
    category: "squash",
    months: [9, 10, 11, 12, 1],
    peakMonths: [10, 11, 12],
    note: "Georgia winter squash",
    swapNote: "Velvety squash flavor for roasting and soups.",
  },
  {
    id: "acorn-squash",
    name: "Acorn squash",
    aliases: ["acorn"],
    icon: "root",
    category: "squash",
    months: [9, 10, 11, 12],
    peakMonths: [10, 11],
    note: "Last of the Georgia harvest",
    swapNote: "Rich nutty squash for stuffing or roasting.",
  },
  {
    id: "pecans",
    name: "Pecans",
    aliases: ["pecan", "georgia pecans"],
    icon: "root",
    category: "nut",
    months: [10, 11, 12],
    peakMonths: [10, 11],
    note: "Late Georgia pecan harvest",
    swapNote: "Toasted crunch for salads, oatmeal, and baking.",
  },
  {
    id: "bananas",
    name: "Bananas",
    aliases: ["banana"],
    icon: "fruit",
    category: "pome",
    months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    peakMonths: [],
    note: "Steady year-round staple",
    swapNote: "Budget-friendly sweetness for smoothies and oatmeal.",
    blsSeriesId: "APU0300711211",
  },
  {
    id: "strawberries",
    name: "Strawberries",
    aliases: ["strawberry"],
    icon: "fruit",
    category: "berry",
    months: [3, 4, 5, 6],
    peakMonths: [4, 5],
    note: "Georgia spring crop",
    swapNote: "Sweet spring berries.",
    blsSeriesId: "APU0300711415",
  },
  {
    id: "blueberries",
    name: "Blueberries",
    aliases: ["blueberry"],
    icon: "fruit",
    category: "berry",
    months: [4, 5, 6, 7, 8],
    peakMonths: [5, 6],
    note: "Georgia summer berry crop",
    swapNote: "Juicy berries for breakfast and baking.",
  },
  {
    id: "fresh-peaches",
    name: "Fresh peaches",
    aliases: ["peach", "peaches"],
    icon: "fruit",
    category: "stone_fruit",
    months: [5, 6, 7, 8, 9],
    peakMonths: [6, 7],
    note: "Georgia summer harvest",
    swapNote: "Fragrant summer stone fruit.",
  },
  {
    id: "tomatoes",
    name: "Tomatoes",
    aliases: ["tomato", "roma tomatoes", "cherry tomatoes"],
    icon: "fruit",
    category: "salad_veg",
    months: [5, 6, 7, 8, 9],
    peakMonths: [6, 7],
    note: "Georgia summer harvest",
    swapNote: "Ripe summer tomatoes.",
    blsSeriesId: "APU0300712311",
  },
  {
    id: "sweet-corn",
    name: "Sweet corn",
    aliases: ["corn", "corn on the cob"],
    icon: "leaf",
    category: "sweet_veg",
    months: [6, 7, 8],
    peakMonths: [6, 7],
    note: "Georgia summer crop",
    swapNote: "Sweet summer kernels.",
  },
  {
    id: "cucumbers",
    name: "Cucumbers",
    aliases: ["cucumber", "organic cucumbers", "organic whole cucumbers"],
    icon: "root",
    category: "salad_veg",
    months: [5, 6, 7, 8, 9],
    peakMonths: [6, 7],
    note: "Georgia summer crop",
    swapNote: "Cool crunch for salads and sandwiches.",
  },
  {
    id: "bell-peppers",
    name: "Bell peppers",
    aliases: ["bell pepper", "pepper", "peppers", "sweet peppers"],
    icon: "fruit",
    category: "salad_veg",
    months: [5, 6, 7, 8, 9],
    peakMonths: [6, 7, 8],
    note: "Georgia summer crop",
    swapNote: "Crisp sweetness raw or roasted.",
  },
  {
    id: "green-beans",
    name: "Green beans",
    aliases: ["string beans", "snap beans"],
    icon: "leaf",
    category: "sweet_veg",
    months: [5, 6, 7, 8, 9, 10, 11],
    peakMonths: [6, 7, 10],
    note: "Spring through fall in Georgia",
    swapNote: "Crisp tender side dish.",
  },
  {
    id: "watermelon",
    name: "Watermelon",
    aliases: ["watermelons"],
    icon: "fruit",
    category: "berry",
    months: [6, 7, 8, 9],
    peakMonths: [7, 8],
    note: "South Georgia summer harvest",
    swapNote: "Refreshing summer melon.",
  },
  {
    id: "vidalia-onions",
    name: "Vidalia onions",
    aliases: ["vidalia", "onions", "onion"],
    icon: "root",
    category: "allium",
    months: [5, 6, 7],
    peakMonths: [5, 6],
    note: "20-county South Georgia season",
    swapNote: "Mild, sweet Georgia onions.",
  },
  {
    id: "romaine-lettuce",
    name: "Romaine lettuce",
    aliases: ["lettuce", "romaine", "salad greens"],
    icon: "leaf",
    category: "leafy",
    months: [3, 4, 5, 10, 11],
    peakMonths: [4, 10],
    note: "Spring and fall greens",
    swapNote: "Crisp salad base.",
    blsSeriesId: "APU0300FL2101",
  },
  {
    id: "apples",
    name: "Fuji apples",
    aliases: ["apple", "apples", "gala apples", "honeycrisp"],
    icon: "fruit",
    category: "pome",
    months: [7, 8, 9, 10, 11],
    peakMonths: [9, 10],
    note: "North Georgia orchards",
    swapNote: "Crisp and sweet for snacking or baking.",
  },
  {
    id: "pears",
    name: "Pears",
    aliases: ["pear", "anjou pears"],
    icon: "fruit",
    category: "pome",
    months: [8, 9, 10, 11],
    peakMonths: [9, 10],
    note: "Late summer and fall crop",
    swapNote: "Soft and juicy once ripe.",
  },
];

export function getSeasonState(entry: ProduceEntry, month = getCurrentMonth()): SeasonState {
  if (!entry.months.includes(month)) return "out_of_season";
  const nextMonth = month === 12 ? 1 : month + 1;
  if (!entry.months.includes(nextMonth) && !entry.peakMonths.includes(month)) {
    return "ending_soon";
  }
  if (entry.peakMonths.includes(month)) return "peak";
  return "in_season";
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

export function matchProduce(
  query: string,
  list: ProduceEntry[] = GEORGIA_PRODUCE
): ProduceEntry | undefined {
  const q = normalizeText(query);
  if (!q) return undefined;

  for (const entry of list) {
    const names = [entry.name, ...entry.aliases].map(normalizeText);
    if (names.includes(q)) return entry;
  }

  for (const entry of list) {
    const names = [entry.name, ...entry.aliases].map(normalizeText);
    if (names.some((n) => q.includes(n) || (q.length >= 4 && n.includes(q)))) {
      return entry;
    }
  }

  return undefined;
}

const WEEKLY_PICK_BY_MONTH: Record<number, string> = {
  1: "satsuma-mandarins",
  2: "collard-greens",
  3: "collard-greens",
  4: "strawberries",
  5: "vidalia-onions",
  6: "fresh-peaches",
  7: "fresh-peaches",
  8: "watermelon",
  9: "apples",
  10: "apples",
  11: "sweet-potatoes",
  12: "satsuma-mandarins",
};

export function getWeeklyPick(
  month = getCurrentMonth(),
  list: ProduceEntry[] = GEORGIA_PRODUCE
): ProduceEntry {
  const targetId = WEEKLY_PICK_BY_MONTH[month] ?? "satsuma-mandarins";
  const mapped = list.find((p) => p.id === targetId);
  if (mapped && getSeasonState(mapped, month) !== "out_of_season") return mapped;
  const topPeak = list.find((p) => getSeasonState(p, month) === "peak");
  if (topPeak) return topPeak;
  const anyIn = list.find((p) => getSeasonState(p, month) === "in_season");
  return anyIn ?? list[0] ?? GEORGIA_PRODUCE[0];
}
