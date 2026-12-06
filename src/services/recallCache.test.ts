import { loadRecallsCache, saveRecallsCache } from "@/services/recallCache";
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

  it("round-trips a saved list", async () => {
    const items = [makeItem("a", "20260101"), makeItem("b", "20260102")];
    await saveRecallsCache(items);
    await expect(loadRecallsCache()).resolves.toEqual(items);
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
