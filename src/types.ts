export type ProduceIcon = "leaf" | "fruit" | "root" | "swap";

export type SeasonState = "peak" | "in_season" | "ending_soon" | "out_of_season";

export type ProduceCategory =
  | "leafy"
  | "cruciferous"
  | "root"
  | "squash"
  | "citrus"
  | "berry"
  | "stone_fruit"
  | "pome"
  | "salad_veg"
  | "sweet_veg"
  | "allium"
  | "nut";

export type ProduceEntry = {
  id: string;
  name: string;
  aliases: string[];
  icon: ProduceIcon;
  category: ProduceCategory;
  months: number[];
  peakMonths: number[];
  note: string;
  swapNote: string;
  blsSeriesId?: string;
};

export type ProduceScope = {
  produce: ProduceEntry[];
  stateCode: string;
};

export type PriceInfo = {
  seriesId: string;
  price: number;
  unit: string;
  label: string;
  period: string;
  changePct: number | null;
  history?: PricePoint[];
};

export type PricePoint = {
  year: number;
  month: number;
  label: string;
  value: number;
};

export type SwapOption = {
  name: string;
  tag: string;
  note: string;
  priceLabel?: string;
};

export type SwapGroup = {
  item: string;
  status: string;
  priceLabel?: string;
  options: SwapOption[];
};

export type ShoppingListItem = {
  id: string;
  name: string;
  checked: boolean;
  favorite?: boolean;
  swappedTo?: string;
};

export type ShoppingList = {
  id: string;
  name: string;
  items: ShoppingListItem[];
};

export type RecallItem = {
  id: string;
  eventId: string;
  source: "fda" | "usda";
  title: string;
  classification: string;
  reason: string;
  firm: string;
  productDescription: string;
  distribution: string;
  date: string;
  rawDate: string;
  codeInfo: string;
  noticeUrl: string;
};
