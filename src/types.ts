export type ProduceIcon = "leaf" | "fruit" | "root" | "swap";

export type SeasonalStatus = "in_season" | "out_of_season" | "ending_soon";

export type SeasonalItem = {
  id: string;
  name: string;
  note: string;
  icon: ProduceIcon;
  status: SeasonalStatus;
  badge?: string;
};

export type WeeklyPick = {
  name: string;
  note: string;
};

export type SwapOption = {
  name: string;
  tag: string;
  note: string;
};

export type SwapGroup = {
  item: string;
  status: string;
  options: SwapOption[];
};

export type RecallItem = {
  id: string;
  eventId: string;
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
