import { forecastPrice } from "@/services/priceForecast";
import type { PricePoint } from "@/types";

function points(values: number[]): PricePoint[] {
  return values.map((value, index) => ({ year: 2026, month: index + 1, label: `M${index + 1}`, value }));
}

describe("forecastPrice", () => {
  it("projects a rising history and labels it rising", () => {
    const result = forecastPrice(points([1, 1.1, 1.2, 1.3]), "in_season");
    expect(result.direction).toBe("rising");
    expect(result.projected).toHaveLength(3);
    expect(result.projected[2].value).toBeGreaterThan(result.actual.at(-1)!.value);
  });

  it("projects a falling history and labels it falling", () => {
    const result = forecastPrice(points([2, 1.9, 1.8, 1.7]), "in_season");
    expect(result.direction).toBe("falling");
    expect(result.projected[0].value).toBeLessThan(result.actual.at(-1)!.value);
  });

  it("applies an off-season upward adjustment to a flat history", () => {
    const result = forecastPrice(points([2, 2, 2, 2]), "out_of_season");
    expect(result.direction).toBe("rising");
    expect(result.projected[0].value).toBeGreaterThan(2);
  });

  it("returns an unavailable state without enough history", () => {
    const result = forecastPrice(points([2]), "peak");
    expect(result.direction).toBe("unavailable");
    expect(result.projected).toEqual([]);
  });
});
