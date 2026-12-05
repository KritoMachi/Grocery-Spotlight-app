import type { RecallItem, SwapGroup, SwapOption } from "@/types";

export const BASE_SWAPS: Record<string, SwapGroup> = {
  "Acorn squash": {
    item: "Acorn squash",
    status: "Ending soon",
    options: [
      {
        name: "Sweet potatoes",
        tag: "Best match",
        note: "Works 1:1 in roasting and soups.",
      },
      {
        name: "Butternut squash",
        tag: "Closest flavor",
        note: "Same squash profile in most recipes.",
      },
      {
        name: "Yukon Gold potatoes",
        tag: "For soups",
        note: "Starchy body for blended soups.",
      },
    ],
  },
  "Fresh peaches": {
    item: "Fresh peaches",
    status: "Out of season",
    options: [
      {
        name: "Fuji apples",
        tag: "Best match",
        note: "Sweet and firm for baking.",
      },
      {
        name: "Pears",
        tag: "Closest texture",
        note: "Soft and juicy once ripe.",
      },
    ],
  },
  "Sweet corn": {
    item: "Sweet corn",
    status: "Out of season",
    options: [
      {
        name: "Sweet potatoes",
        tag: "Best match",
        note: "Sweet and hearty side dish.",
      },
      {
        name: "Frozen corn",
        tag: "Same ingredient",
        note: "Picked at peak season for cooked dishes.",
      },
    ],
  },
  "Organic cucumbers": {
    item: "Organic cucumbers",
    status: "Recalled",
    options: [
      {
        name: "Greenhouse English cucumbers",
        tag: "Safe pick",
        note: "Same crunch in salads and sandwiches.",
      },
      {
        name: "Zucchini",
        tag: "Cooked or raw",
        note: "Mild flavor, slice thin for salads.",
      },
    ],
  },
};

export function getRecallSwapOptions(recall: RecallItem): SwapOption[] {
  const text = `${recall.title} ${recall.productDescription}`.toLowerCase();

  if (/(berry|blueberr|strawberr|raspberr|blackberr)/.test(text)) {
    return [
      { name: "Fuji apples", tag: "In season", note: "Crisp sweetness for oatmeal and baking." },
      { name: "Pears", tag: "Fresh pick", note: "Juicy texture for fruit bowls." },
    ];
  }
  if (/cucumber/.test(text)) {
    return BASE_SWAPS["Organic cucumbers"].options;
  }
  if (/(lettuce|spinach|greens|salad|kale|arugula)/.test(text)) {
    return [
      { name: "Collard greens", tag: "In season", note: "Local Georgia harvest." },
      { name: "Turnip greens", tag: "In season", note: "Tender when braised or sauteed." },
    ];
  }
  if (/(tea|coffee|drink|beverage|juice)/.test(text)) {
    return [
      { name: "Herbal peppermint tea", tag: "Safe pick", note: "Caffeine-free single-herb brew." },
      { name: "Chamomile tea", tag: "Safe pick", note: "Light floral cup." },
    ];
  }
  if (/(milk|cheese|yogurt|dairy|butter|cream)/.test(text)) {
    return [
      { name: "Oat milk", tag: "Dairy-free", note: "Neutral flavor for coffee and baking." },
      { name: "Almond yogurt", tag: "Dairy-free", note: "Smooth texture for bowls." },
    ];
  }

  return [
    { name: "Sweet potatoes", tag: "In season", note: "Peak Georgia harvest." },
    { name: "Fuji apples", tag: "In season", note: "North Georgia orchards." },
  ];
}

export function getSwapGroup(item: string, recalls: RecallItem[]): SwapGroup {
  if (BASE_SWAPS[item]) {
    return BASE_SWAPS[item];
  }

  const recall = recalls.find((r) => r.title === item);
  if (recall) {
    return {
      item: recall.title,
      status: "Recalled",
      options: getRecallSwapOptions(recall),
    };
  }

  return {
    item,
    status: "Swap",
    options: [
      { name: "Sweet potatoes", tag: "In season", note: "Peak Georgia harvest." },
      { name: "Fuji apples", tag: "In season", note: "North Georgia orchards." },
    ],
  };
}
