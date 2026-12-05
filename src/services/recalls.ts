import type { RecallItem } from "@/types";

type OpenFdaRecord = {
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

type OpenFdaResponse = {
  results?: OpenFdaRecord[];
};

const FDA_ENDPOINT = "https://api.fda.gov/food/enforcement.json";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const FALLBACK_RECALLS: RecallItem[] = [
  {
    id: "sample-cucumber-1",
    eventId: "",
    title: "Organic whole cucumbers",
    classification: "Class I",
    reason: "Possible Salmonella contamination",
    firm: "FreshRidge Organic, SunHarvest Local",
    productDescription: "2-count wrapped packs and loose bulk organic whole cucumbers.",
    distribution: "Georgia and Southeast",
    date: "Nov 3, 2026",
    rawDate: "20261103",
    codeInfo: "",
    noticeUrl: "https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts",
  },
];

function summarizeProduct(description: string): string {
  const clean = description
    .replace(/\s+/g, " ")
    .replace(/\//g, " ")
    .trim();
  const cut = clean.split(/(?:,\s*Net\s*Wt|\bNet\s*Wt\.?|;|\s+\(|\.\s+|\bUPC\b)/i)[0]?.trim() || clean;
  if (cut.length <= 55) return cut;
  return `${cut.slice(0, 52).trim()}...`;
}

function formatFdaDate(yyyymmdd: string): string {
  if (!/^\d{8}$/.test(yyyymmdd)) return yyyymmdd || "Recent";
  const year = yyyymmdd.slice(0, 4);
  const monthIdx = Number(yyyymmdd.slice(4, 6)) - 1;
  const day = Number(yyyymmdd.slice(6, 8));
  const month = MONTHS[monthIdx] ?? "Jan";
  return `${month} ${day}, ${year}`;
}

function summarizeDistribution(dist: string): string {
  const clean = dist.replace(/\s+/g, " ").trim();
  if (!clean) return "United States";
  if (/nationwide/i.test(clean)) return "Nationwide";
  if (clean.length <= 40) return clean;
  return `${clean.slice(0, 37).trim()}...`;
}

function mapRecord(r: OpenFdaRecord, index: number): RecallItem {
  const eventId = (r.event_id || "").trim();
  const rawDate = r.report_date || r.recall_initiation_date || "";
  const description = (r.product_description || "Food product").replace(/\s+/g, " ").trim();

  return {
    id: r.recall_number || eventId || `fda-${index}`,
    eventId,
    title: summarizeProduct(description),
    classification: r.classification || "Class II",
    reason: (r.reason_for_recall || "Safety recall").replace(/\s+/g, " ").trim(),
    firm: (r.recalling_firm || "Unknown firm").replace(/\s+/g, " ").trim(),
    productDescription: description,
    distribution: summarizeDistribution(r.distribution_pattern || ""),
    date: formatFdaDate(rawDate),
    rawDate,
    codeInfo: (r.code_info || "").replace(/\s+/g, " ").trim(),
    noticeUrl: eventId
      ? `https://www.accessdata.fda.gov/scripts/ires/?Event=${encodeURIComponent(eventId)}`
      : "https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts",
  };
}

export async function fetchRecalls(
  stateName: string,
  stateCode: string
): Promise<{ recalls: RecallItem[]; isLive: boolean }> {
  try {
    const search = `status:"Ongoing"+AND+classification:("Class I"+OR+"Class II")+AND+(distribution_pattern:${encodeURIComponent(
      stateName
    )}+OR+distribution_pattern:${encodeURIComponent(stateCode)}+OR+distribution_pattern:Nationwide)`;
    const apiKey = process.env.EXPO_PUBLIC_FDA_API_KEY;
    const keyParam = apiKey ? `&api_key=${encodeURIComponent(apiKey)}` : "";
    const url = `${FDA_ENDPOINT}?search=${search}&sort=report_date:desc&limit=20${keyParam}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`FDA API error ${res.status}`);

    const data = (await res.json()) as OpenFdaResponse;
    const raw = data.results ?? [];
    if (!raw.length) throw new Error("Empty FDA results");

    const seenEvents = new Set<string>();
    const deduped: RecallItem[] = [];

    raw.forEach((record, index) => {
      const eventKey = record.event_id?.trim() || `idx-${index}`;
      if (seenEvents.has(eventKey)) return;
      seenEvents.add(eventKey);
      deduped.push(mapRecord(record, index));
    });

    deduped.sort((a, b) => {
      if (a.rawDate !== b.rawDate) return b.rawDate.localeCompare(a.rawDate);
      if (a.classification === b.classification) return 0;
      return a.classification === "Class I" ? -1 : 1;
    });

    return { recalls: deduped.slice(0, 6), isLive: true };
  } catch {
    return { recalls: FALLBACK_RECALLS, isLive: false };
  }
}
