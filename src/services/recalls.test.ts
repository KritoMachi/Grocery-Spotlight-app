import { formatFdaDate, summarizeProduct } from "@/services/recalls";

describe("fda record mapping (existing helpers, regression)", () => {
  it("formats yyyymmdd dates", () => {
    expect(formatFdaDate("20261125")).toBe("Nov 25, 2026");
    expect(formatFdaDate("20240209")).toBe("Feb 9, 2024");
  });

  it("passes through malformed dates", () => {
    expect(formatFdaDate("")).toBe("Recent");
    expect(formatFdaDate("not-a-date")).toBe("not-a-date");
  });

  it("truncates long product descriptions", () => {
    const long = "A".repeat(80);
    const out = summarizeProduct(long);
    expect(out.length).toBeLessThanOrEqual(55);
    expect(out.endsWith("...")).toBe(true);
  });
});
