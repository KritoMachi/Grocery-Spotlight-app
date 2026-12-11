import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { PillButton, ScreenHeader, StatusPill } from "@/components/UI";
import { useAppState } from "@/context/AppStateContext";
import { getCurrentMonth } from "@/data/georgiaCalendar";
import { getSwapGroup } from "@/data/swaps";
import { colors, fonts } from "@/theme";

export default function SwapDetailScreen() {
  const { item } = useLocalSearchParams<{ item: string }>();
  const { swaps, setSwap, removeSwap, addToList, isOnList, recalls, prices, scope } = useAppState();

  const itemName = Array.isArray(item) ? item[0] : item || "Acorn squash";
  const group = getSwapGroup(itemName, recalls, prices, getCurrentMonth(), scope);
  const chosen = swaps[group.item] || swaps[itemName];
  const itemIsOnList = isOnList(itemName);

  const handlePick = (substitute: string) => {
    if (itemIsOnList) {
      setSwap(itemName, substitute);
    } else {
      // Seasonal items can be swapped before they are on a list. In that case,
      // add the selected substitute directly so the action has a visible result.
      addToList({ name: substitute });
    }
    router.back();
  };

  const handleUndo = () => {
    removeSwap(itemName);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenHeader title="Find a swap" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.itemHeader}>
          <View style={styles.itemLeft}>
            <Text style={styles.itemTitle}>{group.item}</Text>
            {group.priceLabel ? (
              <Text style={styles.itemPrice}>South US avg · {group.priceLabel}</Text>
            ) : null}
          </View>
          <StatusPill
            label={group.status}
            variant={
              group.status === "Recalled"
                ? "alert"
                : group.status === "Peak in GA" || group.status === "In season"
                  ? "peak"
                  : "off"
            }
          />
        </View>

        {group.options.map((opt) => {
          const picked = chosen === opt.name;
          return (
            <View key={opt.name} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{opt.name}</Text>
                <StatusPill label={opt.tag} variant="peak" />
              </View>
              <Text style={styles.cardNote}>
                {opt.priceLabel ? `${opt.note} · ${opt.priceLabel}` : opt.note}
              </Text>
              <PillButton
                label={picked ? "Using this instead" : itemIsOnList ? "Use this instead" : "Add this to list"}
                variant={picked ? "done" : "primary"}
                onPress={() => handlePick(opt.name)}
              />
            </View>
          );
        })}

        {chosen ? (
          <View style={styles.undoWrap}>
            <PillButton label="Undo swap" small variant="light" onPress={handleUndo} />
          </View>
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
  itemLeft: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    fontWeight: "700",
    color: colors.forest,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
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
  undoWrap: {
    alignSelf: "flex-start",
    marginTop: 2,
  },
});
