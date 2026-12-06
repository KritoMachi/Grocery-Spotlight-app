import { fetchRecalls } from "@/services/recalls";
import { loadRecallsCache, saveRecallsCache } from "@/services/recallCache";
import type { RecallItem } from "@/types";
import { clearMockStorage } from "@/services/__mocks__/async-storage";

// The bundled sample fixture, imported the same way the app will.
import sampleResponse from "@/data/recalls-sample.json";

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

function mockLiveFetch(records: unknown[]) {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ meta: { results: { total: records.length } }, results: records }),
  });
}

beforeEach(() => {
  clearMockStorage();
  jest.resetAllMocks();
  global.fetch = jest.fn() as unknown as typeof fetch;
});

describe("fetchRecalls fallback chain", () => {
  it("live success: returns live recalls and saves them to the cache", async () => {
    mockLiveFetch([
      {
        event_id: "e1",
        recall_number: "R-1",
        classification: "Class I",
        product_description: "Blueberries 10 OZ",
        reason_for_recall: "Possible Listeria",
        recalling_firm: "Berry Co",
        distribution_pattern: "Nationwide",
        report_date: "20261125",
      },
    ]);

    const res = await fetchRecalls("Georgia", "GA");

    expect(res.origin).toBe("live");
    expect(res.recalls).toHaveLength(1);
    expect(res.recalls[0].id).toBe("R-1");
    expect(res.recalls[0].source).toBe("fda");
    const cached = await loadRecallsCache();
    expect(cached?.recalls).toEqual(res.recalls);
    expect(cached?.savedAt).toBeGreaterThanOrEqual(Date.now() - 5000);
  });

  it("network failure with a cache: returns the cached recalls", async () => {
    const cached = [makeItem("c1", "20260101"), makeItem("c2", "20260102")];
    await saveRecallsCache(cached, 1700000000000);
    (global.fetch as jest.Mock).mockRejectedValue(new Error("Network is down"));

    const res = await fetchRecalls("Georgia", "GA");

    expect(res.origin).toBe("cache");
    expect(res.recalls).toEqual(cached);
    expect(res.savedAt).toBe(1700000000000);
  });

  it("network failure without a cache: returns the bundled sample", async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error("Network is down"));

    const res = await fetchRecalls("Georgia", "GA");

    expect(res.origin).toBe("sample");
    expect(res.recalls.length).toBeGreaterThan(0);
    expect(res.recalls.every((r) => r.source === "fda")).toBe(true);
    // The sample must be real captured data, not the old fake cucumber.
    expect(res.recalls.some((r) => r.title.includes("cucumber"))).toBe(false);
  });

  it("HTTP error with a cache: returns the cached recalls", async () => {
    const cached = [makeItem("c1", "20260101")];
    await saveRecallsCache(cached, 1700000000000);
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 503, json: async () => ({}) });

    const res = await fetchRecalls("Georgia", "GA");

    expect(res.origin).toBe("cache");
    expect(res.recalls).toEqual(cached);
    expect(res.savedAt).toBe(1700000000000);
  });

  it("empty live results: falls back to cache, then sample", async () => {
    mockLiveFetch([]);
    (global.fetch as jest.Mock).mockClear();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ meta: { results: { total: 0 } }, results: [] }),
    });

    const res = await fetchRecalls("Georgia", "GA");

    expect(res.origin).toBe("sample");
    expect(res.recalls.length).toBeGreaterThan(0);
  });

  it("maps the bundled sample fixture into valid recalls", async () => {
    const results = (sampleResponse as { results: unknown[] }).results;
    expect(results.length).toBeGreaterThan(0);
    const first = results[0] as { report_date?: string; classification?: string };
    expect(first.report_date).toMatch(/^\d{8}$/);
    expect(["Class I", "Class II"]).toContain(first.classification);
  });
});
