import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CpiChart } from "@/components/CpiChart";
import { ScreenHeader, StatusPill } from "@/components/UI";
import {
  CPI_CATS,
  dirOf,
  fetchCpi,
  fmtAbs,
  fmtPct,
  hundredNow,
  pctChange,
  rangeOptions,
  spanMonths,
  windowSlots,
} from "@/services/cpi";
import type { CpiDir, CpiResult, CpiSlot } from "@/services/cpi";
import { relativeTimeLabel } from "@/services/recallCache";
import { colors, fonts } from "@/theme";

const DIR_PILL = {
  up: { label: "Higher", variant: "warn" },
  down: { label: "Lower", variant: "peak" },
  flat: { label: "About the same", variant: "off" },
  none: { label: "No comparison", variant: "off" },
} as const;

const DIR_ARROW: Record<CpiDir, string> = {
  up: "\u25B2",
  down: "\u25BC",
  flat: "",
  none: "",
};

function firstFilled(slots: CpiSlot[]): number {
  const idx = slots.findIndex((slot) => slot.pt !== null);
  return idx === -1 ? 0 : idx;
}

function lastFilled(slots: CpiSlot[]): number {
  for (let idx = slots.length - 1; idx >= 0; idx -= 1) {
    if (slots[idx].pt) return idx;
  }
  return slots.length - 1;
}

export default function TrendsScreen() {
  const [res, setRes] = useState<CpiResult | null>(null);
  const [busy, setBusy] = useState(true);
  const [selId, setSelId] = useState(CPI_CATS[0].id);
  const [pick, setPick] = useState<number | null>(null);
  const [range, setRange] = useState("1y");

  const load = useCallback(async (force: boolean) => {
    setBusy(true);
    const out = await fetchCpi(force);
    setRes(out);
    setBusy(false);
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const cats = useMemo(() => {
    if (!res) return [];
    return CPI_CATS.filter((cat) => (res.map[cat.seriesId]?.length ?? 0) > 0);
  }, [res]);

  const cat = cats.find((item) => item.id === selId) ?? cats[0];
  const pts = useMemo(() => (res && cat ? res.map[cat.seriesId] : []), [res, cat]);
  const opts = useMemo(() => rangeOptions(spanMonths(pts)), [pts]);
  const active = opts.find((opt) => opt.id === range) ?? opts[0];
  const slots = useMemo(() => windowSlots(pts, active ? active.months : 12), [pts, active]);
  const firstIdx = firstFilled(slots);
  const latIdx = lastFilled(slots);
  const selIdx = pick !== null && pick < slots.length ? pick : firstIdx;
  const selSlot = slots[selIdx];
  const latPt = slots[latIdx]?.pt ?? null;
  const basePt = selSlot?.pt ?? null;
  const isLat = selIdx === latIdx;
  const chg = basePt && latPt && !isLat ? pctChange(latPt.value, basePt.value) : null;
  const dir = dirOf(chg);
  const pill = DIR_PILL[dir];
  const pillText = DIR_ARROW[dir] ? `${DIR_ARROW[dir]} ${pill.label}` : pill.label;
  const chartBase = basePt ?? slots[firstIdx]?.pt ?? null;
  const yearly = slots.length > 12;
  const latMonth = slots[latIdx]?.month;
  const months = slots
    .map((slot, idx) => ({ slot, idx }))
    .filter(({ slot, idx }) => {
      if (slot.pt === null || idx === latIdx) return false;
      return yearly ? slot.month === latMonth : true;
    });

  let hero = "--";
  let cap = "";
  let gloss = "";
  if (!basePt) {
    cap = `No price data was published for ${selSlot?.label}. Pick another month.`;
  } else if (isLat) {
    cap = `${selSlot.label} is the latest month. Pick an earlier month to compare.`;
  } else if (chg !== null && latPt) {
    const amt = dir === "flat" ? "" : `${fmtAbs(chg)} `;
    const word =
      dir === "up" ? "higher than" : dir === "down" ? "lower than" : "about the same as";
    hero = fmtPct(chg);
    cap = `Prices in ${latPt.label} are ${amt}${word} in ${basePt.label}.`;
    gloss = `What cost $100 in ${basePt.label} costs about ${hundredNow(chg)} in ${latPt.label}, on average.`;
  }

  const pickCat = (id: string) => {
    setSelId(id);
    setPick(null);
  };

  const pickRange = (id: string) => {
    setRange(id);
    setPick(null);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScreenHeader title="Grocery prices" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={busy && res !== null}
            onRefresh={() => void load(true)}
            tintColor={colors.forest}
          />
        }
      >
        {res === null ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={colors.forest} />
          </View>
        ) : !cat ? (
          <Text style={styles.empty}>No price data is available right now.</Text>
        ) : (
          <>
            {res.origin !== "live" ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>
                  {res.origin === "cache"
                    ? `Can't get new price data right now. Showing data from ${relativeTimeLabel(res.savedAt)}.`
                    : "Can't get new price data right now. Showing example data."}
                </Text>
              </View>
            ) : null}

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipsWrap}
              contentContainerStyle={styles.chips}
            >
              {cats.map((item) => {
                const on = item.id === cat.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => pickCat(item.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.pressed]}
                  >
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>{item.name}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {months.length > 0 ? (
              <>
                <Text style={styles.compareLabel}>Compare {latPt?.label} with</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.chipsWrap}
                  contentContainerStyle={styles.chips}
                >
                  {months.map(({ slot, idx }) => {
                    const on = idx === selIdx;
                    return (
                      <Pressable
                        key={slot.label}
                        onPress={() => setPick(idx)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: on }}
                        style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.pressed]}
                      >
                        <Text style={[styles.chipText, on && styles.chipTextOn]}>
                          {yearly ? String(slot.year) : slot.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </>
            ) : null}

            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardTitleWrap}>
                  <Text style={styles.cardTitle}>{cat.name}</Text>
                  <Text style={styles.cardSub}>{cat.official}</Text>
                </View>
                <StatusPill label={pillText} variant={pill.variant} />
              </View>

              <Text style={styles.hero}>{hero}</Text>
              <Text style={styles.heroCap}>{cap}</Text>
              {gloss ? <Text style={styles.gloss}>{gloss}</Text> : null}

              {chartBase ? (
                <CpiChart slots={slots} selIdx={selIdx} baseVal={chartBase.value} onSel={setPick} />
              ) : null}
              {opts.length > 1 ? (
                <View style={styles.ranges}>
                  {opts.map((opt) => {
                    const on = active ? opt.id === active.id : false;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => pickRange(opt.id)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: on }}
                        style={[styles.rangeBtn, on && styles.rangeBtnOn]}
                      >
                        <Text style={[styles.rangeText, on && styles.rangeTextOn]}>{opt.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
              <Text style={styles.hint}>
                Slide the marker along the chart to compare with a different month.
              </Text>
            </View>

            <Text style={styles.note}>
              Source: U.S. Bureau of Labor Statistics (Consumer Price Index), national averages, not
              seasonally adjusted. These show how much prices have changed, not what an item costs
              at your store.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 12,
  },
  loader: {
    paddingVertical: 48,
    alignItems: "center",
  },
  empty: {
    color: colors.muted,
    fontSize: 15,
    paddingVertical: 24,
    textAlign: "center",
  },
  banner: {
    backgroundColor: colors.mint,
    borderRadius: 12,
    padding: 12,
  },
  bannerText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
  },
  chipsWrap: {
    flexGrow: 0,
    marginHorizontal: -20,
  },
  chips: {
    gap: 8,
    paddingHorizontal: 20,
  },
  chip: {
    backgroundColor: colors.mint,
    borderColor: colors.line,
    borderRadius: 99,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipOn: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.forest,
  },
  chipTextOn: {
    color: colors.paper,
  },
  card: {
    backgroundColor: colors.mint,
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  cardTitleWrap: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    fontWeight: "700",
    color: colors.forest,
  },
  cardSub: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 1,
  },
  hero: {
    fontSize: 48,
    lineHeight: 54,
    fontWeight: "700",
    color: colors.ink,
    marginTop: 6,
  },
  heroCap: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  gloss: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
    marginBottom: 6,
  },
  ranges: {
    flexDirection: "row",
    backgroundColor: colors.paper,
    borderRadius: 99,
    padding: 3,
    marginTop: 6,
  },
  rangeBtn: {
    flex: 1,
    alignItems: "center",
    borderRadius: 99,
    paddingVertical: 7,
  },
  rangeBtnOn: {
    backgroundColor: colors.forest,
  },
  rangeText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.forest,
  },
  rangeTextOn: {
    color: colors.paper,
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
  },
  compareLabel: {
    fontSize: 14,
    color: colors.muted,
    marginBottom: -4,
  },
  note: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
    marginTop: 4,
  },
  pressed: {
    opacity: 0.78,
  },
});
