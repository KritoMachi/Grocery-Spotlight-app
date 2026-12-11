import React, { useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { PillButton, ScreenHeader, StatusPill } from "@/components/UI";
import { formatSubstituteLabel, useAppState } from "@/context/AppStateContext";
import { findMatchingRecall } from "@/data/swaps";
import { relativeTimeLabel } from "@/services/recallCache";
import { colors, fonts } from "@/theme";

export default function RecallsScreen() {
  const {
    recalls,
    recallsLoading,
    recallsOrigin,
    recallsSavedAt,
    refreshRecalls,
    lists,
    swaps,
    clearToast,
  } = useAppState();
  const [query, setQuery] = useState("");

  const chip = recallsLoading ? "Loading" : `${recalls.length} active`;
  const normalizedQuery = query.trim().toLowerCase();
  const visibleRecalls = recalls.filter((recall) => {
    if (!normalizedQuery) return true;
    return [recall.title, recall.productDescription, recall.firm, recall.reason, recall.classification]
      .some((value) => value.toLowerCase().includes(normalizedQuery));
  });

  const openNotice = (id: string) => {
    clearToast();
    router.push({ pathname: "/recall/[id]", params: { id } });
  };

  const openSwap = (item: string) => {
    clearToast();
    router.push({ pathname: "/swap/[item]", params: { item } });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScreenHeader title="Recalls" chip={chip} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={recallsLoading}
            onRefresh={() => void refreshRecalls()}
            tintColor={colors.forest}
          />
        }
      >
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search recalls..."
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={styles.searchInput}
          accessibilityLabel="Search recalls"
        />
        {recallsOrigin !== "live" ? (
          <View style={styles.offlineBanner}>
            <Text style={styles.offlineText}>
              {recallsOrigin === "cache"
                ? `Can't get new recalls right now. Showing recalls from ${relativeTimeLabel(recallsSavedAt)}.`
                : "Can't get new recalls right now. Showing example recalls."}
            </Text>
          </View>
        ) : null}

        {recallsLoading && recalls.length === 0 ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={colors.forest} />
          </View>
        ) : (
          visibleRecalls.length > 0 ? visibleRecalls.map((recall) => {
            const match = lists
              .flatMap((l) => l.items.map((li) => ({ item: li, listName: l.name })))
              .find(({ item }) => !item.checked && findMatchingRecall(item.name, [recall]));
            const matchedList = match?.item;
            const swapKey = matchedList?.name || recall.title;
            const chosen = swaps[swapKey] || swaps[recall.title];
            const isClassOne = recall.classification === "Class I";

            return (
              <View key={recall.id} style={styles.alertCard}>
                <View style={styles.topRow}>
                  <View style={styles.badges}>
                    <StatusPill
                      label={recall.classification}
                      variant={isClassOne ? "alert" : "warn"}
                    />
                    {matchedList ? (
                      <StatusPill
                        label={
                          lists.length > 1
                            ? `On your list (in ${match!.listName})`
                            : "On your list"
                        }
                        variant="squash"
                      />
                    ) : null}
                  </View>
                  <Text style={styles.date}>{recall.date}</Text>
                </View>

                <Text style={styles.title}>{recall.title}</Text>
                <Text style={styles.summary} numberOfLines={3}>
                  {recall.reason} · {recall.firm}
                </Text>

                {chosen ? (
                  <StatusPill label={`Swapped to ${formatSubstituteLabel(chosen)}`} variant="peak" />
                ) : null}

                <View style={styles.actions}>
                  <PillButton
                    label="View notice"
                    small
                    variant="light"
                    onPress={() => openNotice(recall.id)}
                  />
                  <PillButton
                    label={chosen ? "Change swap" : "Swap"}
                    small
                    variant={chosen ? "light" : "primary"}
                    onPress={() => openSwap(swapKey)}
                  />
                </View>
              </View>
            );
          }) : <Text style={styles.empty}>No recalls match that search.</Text>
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
  searchInput: {
    backgroundColor: colors.mint,
    borderColor: colors.line,
    borderRadius: 99,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  empty: {
    color: colors.muted,
    fontSize: 15,
    paddingVertical: 24,
    textAlign: "center",
  },
  loader: {
    paddingVertical: 48,
    alignItems: "center",
  },
  offlineBanner: {
    backgroundColor: colors.mint,
    borderRadius: 12,
    padding: 12,
  },
  offlineText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
  },
  alertCard: {
    backgroundColor: colors.tomatoTint,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  badges: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  date: {
    flexShrink: 0,
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
    marginLeft: 8,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 22,
    fontWeight: "700",
    color: colors.ink,
    lineHeight: 27,
  },
  summary: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 2,
  },
});
