import { fetchRecalls } from "@/services/recalls";
import { loadRecallsCache, relativeTimeLabel, saveRecallsCache } from "@/services/recallCache";
import type { RecallItem } from "@/types";
import { clearMockStorage } from "@/services/__mocks__/async-storage";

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

const LIVE_RECORD = {
  event_id: "e1",
  recall_number: "R-1",
  classification: "Class I",
  product_description: "Blueberries 10 OZ",
  reason_for_recall: "Possible Listeria",
  recalling_firm: "Berry Co",
  distribution_pattern: "Nationwide",
  report_date: "20261125",
};

function mockLiveFetch() {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ meta: { results: { total: 1 } }, results: [LIVE_RECORD] }),
  });
}

function mockNetworkDown() {
  (global.fetch as jest.Mock).mockRejectedValue(new Error("Network is down"));
}

beforeEach(() => {
  clearMockStorage();
  jest.useRealTimers();
  global.fetch = jest.fn() as unknown as typeof fetch;
});

afterEach(() => {
  jest.useRealTimers();
});

describe("cache banner repro: online refresh, wait, then offline refresh", () => {
  it("keeps the ORIGINAL savedAt when a later fetch fails (no 'just now')", async () => {
    // 1. Online: pull-to-refresh succeeds. The cache is stamped with the fetch time.
    mockLiveFetch();
    const t0 = Date.now();
    const live = await fetchRecalls("Georgia", "GA");
    expect(live.origin).toBe("live");
    const originalSavedAt = (await loadRecallsCache())?.savedAt;
    expect(originalSavedAt).toBeGreaterThanOrEqual(t0);

    // 2. Wait 3 minutes (real time, like the user's repro).
    jest.useFakeTimers();
    jest.setSystemTime(t0 + 3 * 60 * 1000);

    // 3. Airplane mode: pull-to-refresh fails, falls back to the cache.
    mockNetworkDown();
    const offline = await fetchRecalls("Georgia", "GA");

    // The banner is built from res.savedAt — it must still be the ORIGINAL fetch time,
    // so the label says "3 minutes ago", not "just now".
    expect(offline.origin).toBe("cache");
    expect(offline.savedAt).toBe(originalSavedAt);
    expect(relativeTimeLabel(offline.savedAt)).toBe("3 minutes ago");
    expect(relativeTimeLabel(offline.savedAt)).not.toBe("just now");

    // 4. The user pulls to refresh AGAIN while still offline. The banner is
    //    rebuilt from the same savedAt — it must not drift to "just now".
    const offlineAgain = await fetchRecalls("Georgia", "GA");
    expect(offlineAgain.origin).toBe("cache");
    expect(offlineAgain.savedAt).toBe(originalSavedAt);
    expect(relativeTimeLabel(offlineAgain.savedAt)).toBe("3 minutes ago");
  });

  it("serving the cache never re-saves it with a fresh timestamp", async () => {
    const cached = [makeItem("c1", "20260101")];
    const original = 1700000000000;
    await saveRecallsCache(cached, original);

    mockNetworkDown();
    await fetchRecalls("Georgia", "GA"); // first offline serve
    await fetchRecalls("Georgia", "GA"); // second offline serve (e.g. app relaunch)

    // The stored timestamp must be untouched by serving the fallback.
    await expect(loadRecallsCache()).resolves.toEqual({ recalls: cached, savedAt: original });
  });
});
