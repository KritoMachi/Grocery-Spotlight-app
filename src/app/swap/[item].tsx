import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { PillButton, ScreenHeader, StatusPill } from "@/components/UI";
import { useAppState } from "@/context/AppStateContext";
import { getSwapGroup } from "@/data/swaps";
import { colors, fonts } from "@/theme";

export default function SwapDetailScreen() {
  const { item } = useLocalSearchParams<{ item: string }>();
  const { swaps, setSwap, recalls } = useAppState();

  const itemName = Array.isArray(item) ? item[0] : item || "Acorn squash";
  const group = getSwapGroup(itemName, recalls);
  const chosen = swaps[group.item];

  const handlePick = (substitute: string) => {
    setSwap(group.item, substitute);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenHeader title="Find a swap" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemTitle}>{group.item}</Text>
          <StatusPill label={group.status} variant={group.status === "Recalled" ? "alert" : "off"} />
        </View>

        {group.options.map((opt) => {
          const picked = chosen === opt.name;
          return (
            <View key={opt.name} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{opt.name}</Text>
                <StatusPill label={opt.tag} variant="peak" />
              </View>
              <Text style={styles.cardNote}>{opt.note}</Text>
              <PillButton
                label={picked ? "Using this instead" : "Use this instead"}
                variant={picked ? "done" : "primary"}
                onPress={() => handlePick(opt.name)}
              />
            </View>
          );
        })}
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
    paddingTop: 6,
    paddingBottom: 24,
    gap: 12,
  },
  itemHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 2,
  },
  itemTitle: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 22,
    fontWeight: "700",
    color: colors.forest,
  },
  card: {
    backgroundColor: colors.mint,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 21,
    fontWeight: "700",
    color: colors.ink,
  },
  cardNote: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
});
