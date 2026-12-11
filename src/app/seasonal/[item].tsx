import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { PillButton, ScreenHeader, SectionTitle, StatusPill } from "@/components/UI";
import { PriceTrendChart } from "@/components/PriceTrendChart";
import { useAppState } from "@/context/AppStateContext";
import { getCurrentMonth, getSeasonState, matchProduce } from "@/data/georgiaCalendar";
import { estimatePriceTrend } from "@/services/pricePrediction";
import { forecastPrice } from "@/services/priceForecast";
import { colors, fonts } from "@/theme";

const STATE_LABELS = {
  peak: "Peak season",
  in_season: "In season",
  ending_soon: "Ending soon",
  out_of_season: "Out of season",
} as const;

export default function SeasonalDetailScreen() {
  const { item } = useLocalSearchParams<{ item: string }>();
  const { addListItem, isOnList, prices, produce: regionList, region } = useAppState();
  const itemName = Array.isArray(item) ? item[0] : item || "Tomatoes";
  const produce = matchProduce(itemName, regionList);

  if (!produce) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <ScreenHeader title="Produce details" onBack={() => router.back()} />
        <View style={styles.empty}><Text style={styles.emptyText}>That produce item could not be found.</Text></View>
      </SafeAreaView>
    );
  }

  const state = getSeasonState(produce, getCurrentMonth());
  const price = produce.blsSeriesId ? prices[produce.blsSeriesId] : undefined;
  const trend = estimatePriceTrend(state, price);
  const forecast = price?.history ? forecastPrice(price.history, state) : null;
  const added = isOnList(produce.name);
  const variant = state === "out_of_season" ? "off" : state === "ending_soon" ? "warn" : "peak";

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenHeader title="Produce details" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.title}>{produce.name}</Text>
          <StatusPill label={STATE_LABELS[state]} variant={variant} />
          <Text style={styles.note}>{produce.note}</Text>
          <PillButton label={added ? "On your list" : "+ Add to list"} small variant={added ? "done" : "light"} onPress={() => addListItem(produce.name)} />
        </View>

        <SectionTitle>Price outlook</SectionTitle>
        <View style={styles.card}>
          <Text style={styles.trend}>{trend.label}</Text>
          <Text style={styles.detail}>{trend.detail}</Text>
          {forecast ? <PriceTrendChart forecast={forecast} /> : null}
          {price ? <Text style={styles.price}>Current reference: {price.label} · {price.period}</Text> : <Text style={styles.price}>No BLS reference price is available for this item yet.</Text>}
          <Text style={styles.source}>{`MVP estimate based on ${region.state} seasonality and available BLS year-over-year data (South region prices).`}</Text>
        </View>

        <SectionTitle>Good to know</SectionTitle>
        <View style={styles.card}>
          <Text style={styles.detail}>{produce.swapNote}</Text>
          {produce.aliases.length > 0 ? <Text style={styles.aliases}>Also searched as: {produce.aliases.join(", ")}</Text> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  scroll: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 24, gap: 12 },
  hero: { backgroundColor: colors.forest, borderRadius: 18, gap: 12, padding: 18 },
  title: { color: colors.paper, fontFamily: fonts.display, fontSize: 28, fontWeight: "700" },
  note: { color: colors.pickBody, fontSize: 15, lineHeight: 22 },
  card: { backgroundColor: colors.mint, borderRadius: 16, gap: 8, padding: 16 },
  trend: { color: colors.forest, fontFamily: fonts.display, fontSize: 22, fontWeight: "700" },
  detail: { color: colors.ink, fontSize: 15, lineHeight: 22 },
  price: { color: colors.green, fontSize: 14, fontWeight: "700", lineHeight: 20 },
  source: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  aliases: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  empty: { alignItems: "center", padding: 24 },
  emptyText: { color: colors.muted, fontSize: 15 },
});
