import type { PriceInfo, PricePoint } from "@/types";

type BlsDatum = {
  year: string;
  period: string;
  periodName: string;
  value: string;
};

type BlsSeries = {
  seriesID: string;
  data: BlsDatum[];
};

type BlsResponse = {
  status?: string;
  Results?: {
    series?: BlsSeries[];
  };
};

const BLS_ENDPOINT = "https://api.bls.gov/publicAPI/v1/timeseries/data/";
const BLS_ENDPOINT_V2 = "https://api.bls.gov/publicAPI/v2/timeseries/data/";

const SERIES_UNITS: Record<string, string> = {
  APU0300711211: "/lb",
  APU0300711311: "/lb",
  APU0300711411: "/lb",
  APU0300711412: "/lb",
  APU0300711415: "/12 oz",
  APU0300712112: "/lb",
  APU0300712311: "/lb",
  APU0300FL2101: "/lb",
};

export const FALLBACK_PRICES: Record<string, PriceInfo> = {
  APU0300711211: {
    seriesId: "APU0300711211",
    price: 0.613,
    unit: "/lb",
    label: "$0.61/lb",
    period: "Oct 2026",
    changePct: null,
  },
  APU0300711311: {
    seriesId: "APU0300711311",
    price: 1.662,
    unit: "/lb",
    label: "$1.66/lb",
    period: "Oct 2026",
    changePct: null,
  },
  APU0300711411: {
    seriesId: "APU0300711411",
    price: 1.517,
    unit: "/lb",
    label: "$1.52/lb",
    period: "Oct 2026",
    changePct: null,
  },
  APU0300711412: {
    seriesId: "APU0300711412",
    price: 2.258,
    unit: "/lb",
    label: "$2.26/lb",
    period: "Oct 2026",
    changePct: null,
  },
  APU0300711415: {
    seriesId: "APU0300711415",
    price: 2.846,
    unit: "/12 oz",
    label: "$2.85 / 12 oz",
    period: "Oct 2026",
    changePct: null,
  },
  APU0300712112: {
    seriesId: "APU0300712112",
    price: 1.064,
    unit: "/lb",
    label: "$1.06/lb",
    period: "Oct 2026",
    changePct: null,
  },
  APU0300712311: {
    seriesId: "APU0300712311",
    price: 2.178,
    unit: "/lb",
    label: "$2.18/lb",
    period: "Oct 2026",
    changePct: null,
  },
  APU0300FL2101: {
    seriesId: "APU0300FL2101",
    price: 4.086,
    unit: "/lb",
    label: "$4.09/lb",
    period: "Oct 2026",
    changePct: null,
  },
};

let cachedPrices: { prices: Record<string, PriceInfo>; isLive: boolean } | null = null;

function formatPriceLabel(price: number, unit: string): string {
  const space = unit.startsWith(" ") || unit === "/12 oz" ? " " : "";
  const cleanUnit = unit === "/12 oz" ? "/ 12 oz" : unit;
  return `$${price.toFixed(2)}${space}${cleanUnit}`;
}

export async function fetchBlsPrices(): Promise<{
  prices: Record<string, PriceInfo>;
  isLive: boolean;
}> {
  if (cachedPrices) return cachedPrices;

  try {
    const year = String(new Date().getFullYear());
    const prevYear = String(new Date().getFullYear() - 1);
    const apiKey = process.env.EXPO_PUBLIC_BLS_API_KEY;
    const endpoint = apiKey ? BLS_ENDPOINT_V2 : BLS_ENDPOINT;

    const payload: Record<string, unknown> = {
      seriesid: Object.keys(SERIES_UNITS),
      startyear: prevYear,
      endyear: year,
    };
    if (apiKey) payload.registrationkey = apiKey;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`BLS error ${res.status}`);

    const json = (await res.json()) as BlsResponse;
    const seriesList = json.Results?.series ?? [];
    if (!seriesList.length) throw new Error("Empty BLS response");

    const parsed: Record<string, PriceInfo> = { ...FALLBACK_PRICES };

    for (const s of seriesList) {
      const numeric = s.data.filter((d) => /^\d+(\.\d+)?$/.test(d.value));
      const latest = numeric[0];
      if (!latest) continue;

      const price = Number(latest.value);
      const history: PricePoint[] = numeric
        .filter((datum) => /^M(0[1-9]|1[0-2])$/.test(datum.period))
        .map((datum) => ({
          year: Number(datum.year),
          month: Number(datum.period.slice(1)),
          label: `${datum.periodName.slice(0, 3)} ${datum.year}`,
          value: Number(datum.value),
        }))
        .sort((a, b) => a.year - b.year || a.month - b.month)
        .slice(-12);
      const prev = numeric.find(
        (d) => d.period === latest.period && d.year === String(Number(latest.year) - 1)
      );
      const prevVal = prev ? Number(prev.value) : null;
      const changePct =
        prevVal && prevVal > 0 ? Math.round(((price - prevVal) / prevVal) * 100) : null;
      const unit = SERIES_UNITS[s.seriesID] ?? "/lb";

      parsed[s.seriesID] = {
        seriesId: s.seriesID,
        price,
        unit,
        label: formatPriceLabel(price, unit),
        period: `${latest.periodName.slice(0, 3)} ${latest.year}`,
        changePct,
        history,
      };
    }

    cachedPrices = { prices: parsed, isLive: true };
    return cachedPrices;
  } catch {
    return { prices: FALLBACK_PRICES, isLive: false };
  }
}
