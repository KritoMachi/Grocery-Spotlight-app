import { loadRecallsCache, saveRecallsCache, relativeTimeLabel } from "@/services/recallCache";
import type { RecallItem } from "@/types";
import { clearMockStorage, setMockStorageItem } from "@/services/__mocks__/async-storage";

function makeItem(id: string, rawDate: string): RecallItem {
  return {
    id,
    eventId: id,
    title: `Product ${id}`,
    classification: "Class I",
    reason: "reason",
    firm: "Firm",
    productDescription: `desc ${id}`,
    distribution: "Nationwide",
    date: "Jan 1, 2026",
    rawDate,
    codeInfo: "",
    noticeUrl: "",
    source: "fda",
  };
}

beforeEach(() => {
  clearMockStorage();
});

describe("recall cache", () => {
  it("returns null when nothing is cached", async () => {
    await expect(loadRecallsCache()).resolves.toBeNull();
  });

  it("round-trips a saved list with its timestamp", async () => {
    const items = [makeItem("a", "20260101"), makeItem("b", "20260102")];
    const savedAt = 1700000000000;
    await saveRecallsCache(items, savedAt);
    await expect(loadRecallsCache()).resolves.toEqual({ recalls: items, savedAt });
  });

  it("stamps the current time when no timestamp is given", async () => {
    const before = Date.now();
    await saveRecallsCache([makeItem("a", "20260101")]);
    const loaded = await loadRecallsCache();
    expect(loaded?.savedAt).toBeGreaterThanOrEqual(before);
    expect(loaded?.savedAt).toBeLessThanOrEqual(Date.now());
  });

  it("reads a bare list from the older cache format", async () => {
    const items = [makeItem("a", "20260101")];
    setMockStorageItem("recalls-cache-v1", JSON.stringify(items));
    await expect(loadRecallsCache()).resolves.toEqual({ recalls: items, savedAt: 0 });
  });

  it("returns null when the cached payload is corrupt", async () => {
    setMockStorageItem("recalls-cache-v1", "{not json");
    await expect(loadRecallsCache()).resolves.toBeNull();
  });

  it("returns null when the cached payload is not a list of recalls", async () => {
    setMockStorageItem("recalls-cache-v1", JSON.stringify({ hello: "world" }));
    await expect(loadRecallsCache()).resolves.toBeNull();
  });
});

describe("relativeTimeLabel", () => {
  it("labels recent saves as 'just now'", () => {
    expect(relativeTimeLabel(Date.now() - 30 * 1000)).toBe("just now");
  });

  it("labels minutes, hours, and days", () => {
    const now = Date.now();
    expect(relativeTimeLabel(now - 5 * 60 * 1000)).toBe("5 minutes ago");
    expect(relativeTimeLabel(now - 90 * 60 * 1000)).toBe("1 hour ago");
    expect(relativeTimeLabel(now - 26 * 60 * 60 * 1000)).toBe("1 day ago");
    expect(relativeTimeLabel(now - 3 * 24 * 60 * 60 * 1000)).toBe("3 days ago");
  });

  it("falls back to a plain date for unknown or old timestamps", () => {
    expect(relativeTimeLabel(undefined)).toBe("a recent fetch");
    expect(relativeTimeLabel(0)).toBe("a recent fetch");
    const oneYearAgo = Date.now() - 400 * 24 * 60 * 60 * 1000;
    expect(relativeTimeLabel(oneYearAgo)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
