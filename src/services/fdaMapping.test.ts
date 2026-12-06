import { mapFdaRecord } from "@/services/recalls";

type FdaRecord = {
  event_id?: string;
  recall_number?: string;
  classification?: string;
  product_description?: string;
  reason_for_recall?: string;
  recalling_firm?: string;
  distribution_pattern?: string;
  report_date?: string;
  recall_initiation_date?: string;
  code_info?: string;
};

const RECORD: FdaRecord = {
  event_id: "93920",
  recall_number: "F-1170-2024",
  classification: "Class I",
  product_description: "H&NATURAL 2 PACK! BRAZIL SEED 60 PIECES, 5 GRAMS PER BOX.",
  reason_for_recall: "Product recalled due to the presence of yellow oleander.",
  recalling_firm: "HandNatural",
  distribution_pattern: "Firm is 100% internet sales. Distribution is unknown at this time.",
  report_date: "20240424",
  recall_initiation_date: "20240209",
  code_info: "No Lot code on label.",
};

describe("mapFdaRecord", () => {
  it("maps every field of a real openFDA record into RecallItem", () => {
    const item = mapFdaRecord(RECORD, 0);

    expect(item.id).toBe("F-1170-2024");
    expect(item.eventId).toBe("93920");
    expect(item.source).toBe("fda");
    expect(item.classification).toBe("Class I");
    expect(item.reason).toBe("Product recalled due to the presence of yellow oleander.");
    expect(item.firm).toBe("HandNatural");
    expect(item.productDescription).toBe(
      "H&NATURAL 2 PACK! BRAZIL SEED 60 PIECES, 5 GRAMS PER BOX."
    );
    expect(item.date).toBe("Apr 24, 2024");
    expect(item.rawDate).toBe("20240424");
    expect(item.codeInfo).toBe("No Lot code on label.");
    expect(item.noticeUrl).toContain("Event=93920");
  });

  it("summarizes the title and distribution", () => {
    const item = mapFdaRecord(RECORD, 0);
    expect(item.title.length).toBeLessThanOrEqual(55);
    expect(item.distribution).not.toBe("");
  });

  it("falls back to recall_initiation_date when report_date is missing", () => {
    const item = mapFdaRecord({ ...RECORD, report_date: undefined }, 0);
    expect(item.rawDate).toBe("20240209");
    expect(item.date).toBe("Feb 9, 2024");
  });

  it("uses the event id as id when there is no recall number", () => {
    const item = mapFdaRecord({ ...RECORD, recall_number: undefined }, 0);
    expect(item.id).toBe("93920");
  });

  it("fills sensible defaults for missing fields", () => {
    const item = mapFdaRecord({ event_id: "123" }, 2);
    expect(item.id).toBe("123");
    expect(item.classification).toBe("Class II");
    expect(item.reason).toBe("Safety recall");
    expect(item.firm).toBe("Unknown firm");
    expect(item.productDescription).toBe("Food product");
    expect(item.distribution).toBe("United States");
  });
});
