import type { PriceInfo, SeasonState } from "@/types";

export type PriceTrend = {
  label: string;
  detail: string;
};

/**
 * A transparent MVP estimate, not a promise of a future price. It combines
 * the produce calendar with BLS year-over-year movement when available.
 */
export function estimatePriceTrend(state: SeasonState, price?: PriceInfo): PriceTrend {
  if (price?.changePct !== null && price?.changePct !== undefined) {
    if (price.changePct >= 5) {
      return { label: "Likely rising", detail: `${price.changePct}% higher than the same period last year.` };
    }
    if (price.changePct <= -5) {
      return { label: "Likely falling", detail: `${Math.abs(price.changePct)}% lower than the same period last year.` };
    }
  }

  if (state === "peak") return { label: "Likely favorable", detail: "Peak local season may support better availability and pricing." };
  if (state === "in_season") return { label: "Likely steady", detail: "In-season availability may help keep prices steadier." };
  if (state === "ending_soon") return { label: "May rise soon", detail: "Availability may tighten as the local season ends." };
  return { label: "Likely higher off-season", detail: "Out-of-season items may rely more on imported supply." };
}
