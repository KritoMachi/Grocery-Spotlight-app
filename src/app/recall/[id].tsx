import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { SafeAreaView } from "react-native-safe-area-context";
import { PillButton, ScreenHeader, SectionTitle, StatusPill } from "@/components/UI";
import { formatSubstituteLabel, useAppState } from "@/context/AppStateContext";
import { getCurrentMonth } from "@/data/georgiaCalendar";
import { findMatchingRecall, getRecallSwapOptions } from "@/data/swaps";
import { colors, fonts } from "@/theme";

const ACTION_STEPS = [
  "Discard or return to the store.",
  "Wash produce drawers and surfaces with warm, soapy water.",
];

export default function RecallNoticeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recalls, swaps, lists, prices, scope } = useAppState();

  const recallId = Array.isArray(id) ? id[0] : id;
  const recall = recalls.find((r) => r.id === recallId) ?? recalls[0];

  if (!recall) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <ScreenHeader title="Recall notice" onBack={() => router.back()} />
      </SafeAreaView>
    );
  }

  const match = lists
    .flatMap((l) => l.items.map((li) => ({ item: li, listName: l.name })))
    .find(({ item }) => !item.checked && findMatchingRecall(item.name, [recall]));
  const matchedList = match?.item;
  const swapKey = matchedList?.name || recall.title;
  const chosen = swaps[swapKey] || swaps[recall.title];
  const topOption = getRecallSwapOptions(recall, getCurrentMonth(), recalls, prices, scope)[0];
  const isClassOne = recall.classification === "Class I";

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenHeader title="Recall notice" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.alertCard}>
          <StatusPill label={recall.classification} variant={isClassOne ? "alert" : "warn"} />
          <Text style={styles.alertTitle}>{recall.title}</Text>
          <Text style={styles.alertReason}>{recall.reason}</Text>

          <View style={styles.metaGrid}>
            <View style={styles.metaCol}>
              <Text style={styles.metaLabel}>Updated</Text>
              <Text style={styles.metaValue}>{recall.date}</Text>
            </View>
            <View style={styles.metaCol}>
              <Text style={styles.metaLabel}>Where</Text>
              <Text style={styles.metaValue}>{recall.distribution}</Text>
            </View>
          </View>
        </View>

        <SectionTitle>Affected products</SectionTitle>
        <View style={styles.infoCard}>
          <View style={styles.kvBlock}>
            <Text style={styles.metaLabel}>Firm</Text>
            <Text style={styles.kvValue}>{recall.firm}</Text>
          </View>
          <View style={styles.kvBlock}>
            <Text style={styles.metaLabel}>Product</Text>
            <Text style={styles.kvValue}>{recall.productDescription}</Text>
          </View>
          {recall.codeInfo ? (
            <View style={styles.kvBlock}>
              <Text style={styles.metaLabel}>Lots</Text>
              <Text style={styles.kvValue}>{recall.codeInfo}</Text>
            </View>
          ) : null}
        </View>

        <SectionTitle>What to do</SectionTitle>
        <View style={styles.steps}>
          {ACTION_STEPS.map((step, idx) => (
            <View key={step} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNum}>{idx + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={() => void WebBrowser.openBrowserAsync(recall.noticeUrl)}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Text style={styles.officialLink}>Official FDA notice ↗</Text>
        </Pressable>

        {matchedList ? (
          <View style={styles.onListRow}>
            <StatusPill
              label={
                lists.length > 1
                  ? `On your list (in ${match!.listName})`
                  : "On your list"
              }
              variant="squash"
            />
          </View>
        ) : null}

        <SectionTitle>Safer alternative</SectionTitle>
        {chosen ? (
          <StatusPill label={`Swapped to ${formatSubstituteLabel(chosen)}`} variant="peak" />
        ) : null}
        <View style={styles.infoCard}>
          <View style={styles.altHeader}>
            <Text style={styles.altTitle}>{topOption.name}</Text>
            <StatusPill label={topOption.tag} variant="peak" />
          </View>
          <Text style={styles.kvValue}>
            {topOption.priceLabel ? `${topOption.note} · ${topOption.priceLabel}` : topOption.note}
          </Text>
          <PillButton
            label={chosen ? "Change swap" : "Swap"}
            variant={chosen ? "light" : "primary"}
            onPress={() => router.push({ pathname: "/swap/[item]", params: { item: swapKey } })}
          />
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
  onListRow: {
    flexDirection: "row",
  },
  alertCard: {
    backgroundColor: colors.tomatoTint,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  alertTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    fontWeight: "700",
    color: colors.ink,
    lineHeight: 27,
  },
  alertReason: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  metaGrid: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  metaCol: {
    flex: 1,
    gap: 2,
  },
  metaLabel: {
    fontSize: 13,
    color: colors.muted,
  },
  metaValue: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
  },
  infoCard: {
    backgroundColor: colors.mint,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  kvBlock: {
    gap: 2,
  },
  kvValue: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  steps: {
    gap: 10,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNum: {
    color: colors.paper,
    fontSize: 14,
    fontWeight: "700",
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  officialLink: {
    color: colors.forest,
    fontSize: 15,
    fontWeight: "700",
  },
  altHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  altTitle: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 21,
    fontWeight: "700",
    color: colors.ink,
  },
  pressed: {
    opacity: 0.78,
  },
});
