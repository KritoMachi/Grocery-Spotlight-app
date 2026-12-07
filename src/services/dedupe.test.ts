import { dedupeByEvent } from "@/services/recalls";
import type { RecallItem } from "@/types";

function makeItem(id: string, eventId: string, rawDate: string): RecallItem {
  return {
    id,
    eventId,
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

describe("dedupeByEvent", () => {
  it("drops records whose event_id was already seen", () => {
    const items = [
      makeItem("a", "ev-1", "20260101"),
      makeItem("b", "ev-1", "20260102"),
      makeItem("c", "ev-2", "20260103"),
    ];
    const out = dedupeByEvent(items);
    expect(out.map((i) => i.id)).toEqual(["a", "c"]);
  });

  it("keeps records without an event_id", () => {
    const items = [makeItem("a", "", "20260101"), makeItem("b", "", "20260102")];
    expect(dedupeByEvent(items).map((i) => i.id)).toEqual(["a", "b"]);
  });

  it("returns an empty list for empty input", () => {
    expect(dedupeByEvent([])).toEqual([]);
  });
});
