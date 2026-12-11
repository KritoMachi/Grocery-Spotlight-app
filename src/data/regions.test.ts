import { GEORGIA_PRODUCE, getWeeklyPick, getSeasonState } from "@/data/georgiaCalendar";
import { STATES, getRegionHeader, produceFor, stateInfo } from "@/data/regions";

describe("regions", () => {
  it("covers most states and leaves a few out", () => {
    expect(STATES).toHaveLength(48);
    expect(stateInfo("GA")?.name).toBe("Georgia");
    expect(stateInfo("FL")).toBeUndefined();
    expect(getRegionHeader(12, "WA").chipLabel).toBe("Washington, Dec");
  });

  it("keeps the Georgia calendar and notes exactly as they were", () => {
    const list = produceFor("GA");
    for (const base of GEORGIA_PRODUCE) {
      expect(list.find((p) => p.id === base.id)).toEqual(base);
    }
  });

  it("builds a sound list for every state", () => {
    for (const st of STATES) {
      const list = produceFor(st.code);
      const ids = list.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const p of list) {
        expect(p.months.length).toBeGreaterThan(0);
        expect(p.months.every((m) => m >= 1 && m <= 12)).toBe(true);
        expect(p.peakMonths.every((m) => p.months.includes(m))).toBe(true);
        if (st.code !== "GA") expect(p.note).not.toMatch(/Georgia/);
      }
    }
  });

  it("changes the list by region", () => {
    const wa = produceFor("WA").map((p) => p.id);
    expect(wa).not.toContain("vidalia-onions");
    expect(wa).not.toContain("pecans");
    expect(wa).toContain("cherries");
    expect(produceFor("TX").map((p) => p.id)).toContain("pecans");
  });

  it("never picks an out-of-season weekly pick", () => {
    for (const st of STATES) {
      const list = produceFor(st.code);
      for (let month = 1; month <= 12; month += 1) {
        const pick = getWeeklyPick(month, list);
        const state = getSeasonState(pick, month);
        expect(state).not.toBe("out_of_season");
      }
    }
  });
});
