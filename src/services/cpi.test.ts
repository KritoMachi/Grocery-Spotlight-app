import { CPI_CATS, fetchCpi, nearestFilled, parseBls, stepFilled, windowSlots } from "@/services/cpi";
import type { CpiPt } from "@/services/cpi";
import { clearMockStorage } from "@/services/__mocks__/async-storage";

beforeEach(() => {
  clearMockStorage();
  global.fetch = jest.fn() as unknown as typeof fetch;
});

describe("cpi", () => {
  it("drops months with no published value", () => {
    const map = parseBls({
      Results: {
        series: [
          {
            seriesID: "CUUR0000SAF11",
            data: [
              { year: "2025", period: "M11", value: "313.9" },
              { year: "2025", period: "M10", value: "-" },
              { year: "2025", period: "M09", value: "316.0" },
            ],
          },
        ],
      },
    });
    expect(map!.CUUR0000SAF11.map((p) => p.month)).toEqual([9, 11]);
  });

  it("leaves an empty slot for an unpublished month", () => {
    const pts: CpiPt[] = [
      { year: 2026, month: 7, label: "Jul 2026", value: 1 },
      { year: 2026, month: 9, label: "Sep 2026", value: 3 },
    ];
    const slots = windowSlots(pts, 3);
    expect(slots.map((s) => s.pt?.value ?? null)).toEqual([1, null, 3]);
    expect(slots[1].label).toBe("Aug 2026");
  });

  it("falls back to the bundled sample when BLS can't be reached", async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error("offline"));
    const res = await fetchCpi();
    expect(res.origin).toBe("sample");
    expect(Object.keys(res.map)).toHaveLength(CPI_CATS.length);
  });

  it("snaps a drag onto the nearest month that has data", () => {
    const pts: CpiPt[] = [
      { year: 2026, month: 7, label: "Jul 2026", value: 1 },
      { year: 2026, month: 9, label: "Sep 2026", value: 3 },
    ];
    const slots = windowSlots(pts, 3);
    expect(nearestFilled(slots, 1)).toBe(0);
    expect(nearestFilled(slots, 9)).toBe(2);
    expect(stepFilled(slots, 0, 1)).toBe(2);
  });

  it("joins two ten-year requests into one sorted history", async () => {
    const year = new Date().getFullYear();
    (global.fetch as jest.Mock).mockImplementation(async (_url: string, init: { body: string }) => {
      const start = Number(JSON.parse(init.body).startyear);
      const rows =
        start === year - 9
          ? [{ year: String(year), period: "M01", value: "300" }]
          : [{ year: String(year - 15), period: "M06", value: "200" }];
      return {
        ok: true,
        status: 200,
        json: async () => ({ Results: { series: [{ seriesID: "CUUR0000SAF11", data: rows }] } }),
      };
    });
    const res = await fetchCpi();
    expect(res.map.CUUR0000SAF11.map((p) => p.value)).toEqual([200, 300]);
  });
});
