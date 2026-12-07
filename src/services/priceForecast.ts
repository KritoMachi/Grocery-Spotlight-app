import type { PricePoint, SeasonState } from "@/types";

export type ForecastDirection = "rising" | "falling" | "steady" | "unavailable";

export type PriceForecast = {
  actual: PricePoint[];
  projected: PricePoint[];
  direction: ForecastDirection;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function nextMonth(year: number, month: number): { year: number; month: number } {
  return month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
}

function seasonalAdjustment(state: SeasonState): number {
  if (state === "peak") return -0.01;
  if (state === "ending_soon") return 0.015;
  if (state === "out_of_season") return 0.03;
  return 0;
}

export function forecastPrice(history: PricePoint[], state: SeasonState, horizon = 3): PriceForecast {
  const actual = history.filter((point) => Number.isFinite(point.value)).slice(-12);
  if (actual.length < 2) return { actual, projected: [], direction: "unavailable" };

  const first = actual[0].value;
  const last = actual[actual.length - 1].value;
  const slope = (last - first) / (actual.length - 1);
  const adjustment = seasonalAdjustment(state);
  const projected: PricePoint[] = [];
  let value = last;
  let cursor = { year: actual[actual.length - 1].year, month: actual[actual.length - 1].month };

  for (let index = 0; index < horizon; index += 1) {
    cursor = nextMonth(cursor.year, cursor.month);
    value = Math.max(0, value + slope + last * adjustment);
    projected.push({
      year: cursor.year,
      month: cursor.month,
      label: `${MONTHS[cursor.month - 1]} ${cursor.year}`,
      value: Number(value.toFixed(2)),
    });
  }

  const relativeChange = last > 0 ? (projected.at(-1)!.value - last) / last : 0;
  const direction: ForecastDirection =
    relativeChange >= 0.02 ? "rising" : relativeChange <= -0.02 ? "falling" : "steady";
  return { actual, projected, direction };
}
