import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronRightIcon, SwapIcon } from "@/components/Icons";
import {
  PillButton,
  ProduceRow,
  ScreenHeader,
  SectionTitle,
  StatusPill,
  ToastBanner,
} from "@/components/UI";
import { formatSubstituteLabel, useAppState } from "@/context/AppStateContext";
import { REGION, SEASONAL_ITEMS, WEEKLY_PICK } from "@/data/seasonal";
import { colors, fonts } from "@/theme";

export default function SeasonalScreen() {
  const { swaps, toast, clearToast } = useAppState();
  const swapEntries = Object.entries(swaps);

  const inSeason = SEASONAL_ITEMS.filter((i) => i.status === "in_season");
  const outOfSeason = SEASONAL_ITEMS.filter((i) => i.status === "out_of_season");
  const endingSoon = SEASONAL_ITEMS.filter((i) => i.status === "ending_soon");

  const openSwap = (item: string) => {
    clearToast();
    router.push({ pathname: "/swap/[item]", params: { item } });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScreenHeader title="What's fresh" chip={REGION.chipLabel} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {toast ? <ToastBanner message={toast} onDismiss={clearToast} /> : null}

        <View style={styles.pickCard}>
          <View style={styles.pickHeader}>
            <Text style={styles.pickTitle}>{WEEKLY_PICK.name}</Text>
            <StatusPill label="Weekly pick" variant="squash" />
          </View>
          <Text style={styles.pickNote}>{WEEKLY_PICK.note}</Text>
        </View>

        {swapEntries.length > 0 ? (
          <>
            <SectionTitle>Your swaps</SectionTitle>
            <View style={styles.list}>
              <Pressable
                onPress={() => {
                  clearToast();
                  router.navigate("/(tabs)/swaps");
                }}
                style={({ pressed }) => [styles.summaryRow, pressed && styles.pressed]}
              >
                <View style={styles.dot}>
                  <SwapIcon />
                </View>
                <View style={styles.summaryText}>
                  <Text style={styles.summaryTitle}>
                    {swapEntries.length} {swapEntries.length === 1 ? "swap" : "swaps"}
                  </Text>
                  {swapEntries.map(([orig, sub]) => (
                    <Text key={orig} style={styles.summaryLine} numberOfLines={1}>
                      {orig} → {sub}
                    </Text>
                  ))}
                </View>
                <View style={styles.seeAll}>
                  <Text style={styles.seeAllText}>See all</Text>
                  <ChevronRightIcon />
                </View>
              </Pressable>
            </View>
          </>
        ) : null}

        <SectionTitle>In season</SectionTitle>
        <View style={styles.list}>
          {inSeason.map((item, idx) => (
            <ProduceRow
              key={item.id}
              icon={item.icon}
              title={item.name}
              subtitle={item.note}
              divider={idx > 0}
              right={<StatusPill label={item.badge || "Peak"} variant="peak" />}
            />
          ))}
        </View>

        <SectionTitle>Out of season</SectionTitle>
        <View style={styles.list}>
          {outOfSeason.map((item, idx) => {
            const chosen = swaps[item.name];
            return (
              <ProduceRow
                key={item.id}
                icon={item.icon}
                title={item.name}
                subtitle={chosen ? `Using ${formatSubstituteLabel(chosen)}` : item.note}
                divider={idx > 0}
                onPress={() => openSwap(item.name)}
                right={
                  chosen ? (
                    <StatusPill label="Swapped" variant="peak" />
                  ) : (
                    <PillButton label="Swap" small onPress={() => openSwap(item.name)} />
                  )
                }
              />
            );
          })}
        </View>

        <SectionTitle>Ending soon</SectionTitle>
        <View style={styles.list}>
          {endingSoon.map((item, idx) => {
            const chosen = swaps[item.name];
            return (
              <ProduceRow
                key={item.id}
                icon={item.icon}
                title={item.name}
                subtitle={chosen ? `Using ${formatSubstituteLabel(chosen)}` : item.note}
                divider={idx > 0}
                onPress={() => openSwap(item.name)}
                right={
                  chosen ? (
                    <StatusPill label="Swapped" variant="peak" />
                  ) : (
                    <PillButton label="Swap" small onPress={() => openSwap(item.name)} />
                  )
                }
              />
            );
          })}
        </View>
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
  pickCard: {
    backgroundColor: colors.forest,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  pickHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  pickTitle: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 23,
    fontWeight: "700",
    color: colors.paper,
  },
  pickNote: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.pickBody,
  },
  list: {
    backgroundColor: colors.mint,
    borderRadius: 16,
    overflow: "hidden",
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  dot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.ink,
  },
  summaryLine: {
    fontSize: 14,
    color: colors.muted,
  },
  seeAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.forest,
  },
  pressed: {
    opacity: 0.78,
  },
});
