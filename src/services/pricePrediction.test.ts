import { estimatePriceTrend } from "@/services/pricePrediction";
import type { PriceInfo } from "@/types";

const price: PriceInfo = {
  seriesId: "test",
  price: 2,
  unit: "/lb",
  label: "$2.00/lb",
  period: "Oct 2026",
  changePct: 8,
};

describe("estimatePriceTrend", () => {
  it("uses BLS year-over-year movement when it is meaningfully higher", () => {
    expect(estimatePriceTrend("in_season", price)).toEqual({
      label: "Likely rising",
      detail: "8% higher than the same period last year.",
    });
  });

  it("uses seasonal availability when there is no year-over-year change", () => {
    expect(estimatePriceTrend("out_of_season", { ...price, changePct: null })).toEqual({
      label: "Likely higher off-season",
      detail: "Out-of-season items may rely more on imported supply.",
    });
  });

  it("does not overstate small changes", () => {
    expect(estimatePriceTrend("peak", { ...price, changePct: 2 }).label).toBe("Likely favorable");
  });
});
