import type { SeasonalItem, WeeklyPick } from "@/types";

export const REGION = {
  state: "Georgia",
  stateCode: "GA",
  month: "November",
  chipLabel: "Georgia, Nov",
};

export const WEEKLY_PICK: WeeklyPick = {
  name: "Sweet potatoes",
  note: "Georgia harvest peak. Great roasted, mashed, or in soups.",
};

export const SEASONAL_ITEMS: SeasonalItem[] = [
  {
    id: "collards",
    name: "Collard greens",
    note: "Georgia fields",
    icon: "leaf",
    status: "in_season",
    badge: "Peak",
  },
  {
    id: "fuji-apples",
    name: "Fuji apples",
    note: "North Georgia",
    icon: "fruit",
    status: "in_season",
    badge: "Peak",
  },
  {
    id: "turnip-greens",
    name: "Turnip greens",
    note: "Local harvest",
    icon: "leaf",
    status: "in_season",
    badge: "Peak",
  },
  {
    id: "peaches",
    name: "Fresh peaches",
    note: "Imported",
    icon: "fruit",
    status: "out_of_season",
  },
  {
    id: "sweet-corn",
    name: "Sweet corn",
    note: "Shipped in",
    icon: "leaf",
    status: "out_of_season",
  },
  {
    id: "acorn-squash",
    name: "Acorn squash",
    note: "Last of harvest",
    icon: "root",
    status: "ending_soon",
  },
];

export async function fetchSeasonalData() {
  return {
    region: REGION,
    weeklyPick: WEEKLY_PICK,
    items: SEASONAL_ITEMS,
  };
}
