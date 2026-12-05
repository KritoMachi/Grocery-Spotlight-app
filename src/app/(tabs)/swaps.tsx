import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  PillButton,
  ProduceRow,
  ScreenHeader,
  SectionTitle,
  ToastBanner,
} from "@/components/UI";
import { useAppState } from "@/context/AppStateContext";
import { BASE_SWAPS } from "@/data/swaps";
import { colors, fonts } from "@/theme";

export default function SwapsScreen() {
  const { swaps, removeSwap, clearSwaps, recalls, toast, clearToast } = useAppState();
  const entries = Object.entries(swaps);

  const candidates = [
    ...Object.keys(BASE_SWAPS)
      .filter((item) => item !== "Organic cucumbers")
      .map((item) => ({ item, note: BASE_SWAPS[item].status })),
    ...(recalls[0] ? [{ item: recalls[0].title, note: "Active recall" }] : []),
  ].filter((c) => !swaps[c.item]);

  const openSwap = (item: string) => {
    clearToast();
    router.push({ pathname: "/swap/[item]", params: { item } });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScreenHeader title="Your swaps" chip={`${entries.length} chosen`} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {toast ? <ToastBanner message={toast} onDismiss={clearToast} /> : null}

        {entries.length > 0 ? (
          <>
            {entries.map(([original, substitute]) => (
              <View key={original} style={styles.card}>
                <Text style={styles.cardTitle}>{substitute}</Text>
                <Text style={styles.cardSub}>For {original.toLowerCase()}</Text>
                <View style={styles.actions}>
                  <PillButton label="Change" small variant="light" onPress={() => openSwap(original)} />
                  <PillButton label="Undo" small variant="light" onPress={() => removeSwap(original)} />
                </View>
              </View>
            ))}
            <View style={styles.clearWrap}>
              <PillButton label="Clear all" small variant="light" onPress={clearSwaps} />
            </View>
          </>
        ) : (
          <Text style={styles.empty}>No swaps chosen yet.</Text>
        )}

        {candidates.length > 0 ? (
          <>
            <SectionTitle>Need a swap?</SectionTitle>
            <View style={styles.list}>
              {candidates.map((c, idx) => (
                <ProduceRow
                  key={c.item}
                  icon="root"
                  title={c.item}
                  subtitle={c.note}
                  divider={idx > 0}
                  onPress={() => openSwap(c.item)}
                  right={<PillButton label="Swap" small onPress={() => openSwap(c.item)} />}
                />
              ))}
            </View>
          </>
        ) : null}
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
  card: {
    backgroundColor: colors.mint,
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    fontWeight: "700",
    color: colors.ink,
  },
  cardSub: {
    fontSize: 15,
    color: colors.muted,
    marginBottom: 4,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  clearWrap: {
    alignSelf: "flex-start",
  },
  empty: {
    fontSize: 16,
    color: colors.muted,
    paddingVertical: 4,
  },
  list: {
    backgroundColor: colors.mint,
    borderRadius: 16,
    overflow: "hidden",
  },
});
