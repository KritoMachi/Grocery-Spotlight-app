import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  PillButton,
  ProduceRow,
  ScreenHeader,
  SectionTitle,
  StatusPill,
} from "@/components/UI";
import { StatePicker } from "@/components/StatePicker";
import { formatSubstituteLabel, useAppState } from "@/context/AppStateContext";
import { getCurrentMonth, getSeasonState, getWeeklyPick } from "@/data/georgiaCalendar";
import { colors, fonts } from "@/theme";

const STATE_LABELS = {
  peak: "Peak season",
  in_season: "In season",
  ending_soon: "Ending soon",
  out_of_season: "Out of season",
} as const;

export default function SeasonalScreen() {
  const { addListItem, isOnList, swaps, prices, clearToast, produce, region, stateCode, setStateCode } =
    useAppState();
  const [query, setQuery] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const month = getCurrentMonth();
  const weeklyPick = getWeeklyPick(month, produce);
  const priceNote =
    region.regionId === "southeast" ? null : "Prices shown are South-region averages.";

  const inSeason = produce.filter((p) => {
    if (p.id === weeklyPick.id) return false;
    const state = getSeasonState(p, month);
    return state === "peak" || state === "in_season";
  });

  const endingSoon = produce.filter(
    (p) => getSeasonState(p, month) === "ending_soon"
  );

  const outOfSeason = produce.filter((p) => getSeasonState(p, month) === "out_of_season");

  const searchResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return produce.filter((item) =>
      [item.name, ...item.aliases].some((name) => name.toLowerCase().includes(normalized))
    );
  }, [query, produce]);

  const openSwap = (item: string) => {
    clearToast();
    router.push({ pathname: "/swap/[item]", params: { item } });
  };

  const openDetails = (item: string) => {
    clearToast();
    router.push({ pathname: "/seasonal/[item]", params: { item } });
  };

  const weeklyPrice = weeklyPick.blsSeriesId ? prices[weeklyPick.blsSeriesId] : undefined;
  const weeklyAdded = isOnList(weeklyPick.name);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScreenHeader
        title="What's fresh"
        chip={region.chipLabel}
        onChipPress={() => setPickerOpen(true)}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search produce..."
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={styles.searchInput}
          accessibilityLabel="Search seasonal produce"
        />

        {query.trim() ? (
          <>
            <SectionTitle>Search results</SectionTitle>
            <View style={styles.list}>
              {searchResults.length > 0 ? searchResults.map((item, idx) => (
                <ProduceRow
                  key={item.id}
                  icon={item.icon}
                  title={item.name}
                  subtitle={`${item.note} · ${STATE_LABELS[getSeasonState(item, month)]}`}
                  divider={idx > 0}
                  onPress={() => openDetails(item.name)}
                  right={
                    isOnList(item.name) ? (
                      <StatusPill label="On list" variant="peak" />
                    ) : (
                      <PillButton label="+ List" small variant="light" onPress={() => addListItem(item.name)} />
                    )
                  }
                />
              )) : <Text style={styles.empty}>No produce matches that search.</Text>}
            </View>
          </>
        ) : null}

        {!query.trim() ? (
        <>
        <View style={styles.pickCard}>
          <View style={styles.pickHeader}>
            <Text style={styles.pickTitle}>{weeklyPick.name}</Text>
            <StatusPill label="Weekly pick" variant="squash" />
          </View>
          <Text style={styles.pickNote}>
            {weeklyPrice ? `${weeklyPick.note} · ${weeklyPrice.label}` : weeklyPick.note}
          </Text>
          <View style={styles.pickActions}>
            <PillButton
              label="View details"
              small
              variant="light"
              onPress={() => openDetails(weeklyPick.name)}
            />
            <PillButton
              label={weeklyAdded ? "On list" : "+ Add to list"}
              small
              variant={weeklyAdded ? "done" : "light"}
              onPress={() => addListItem(weeklyPick.name)}
            />
          </View>
        </View>

        <SectionTitle>{`In season in ${region.state}`}</SectionTitle>
        {priceNote ? <Text style={styles.priceNote}>{priceNote}</Text> : null}
        <View style={styles.list}>
          {inSeason.map((item, idx) => {
            const price = item.blsSeriesId ? prices[item.blsSeriesId] : undefined;
            const added = isOnList(item.name);
            return (
                <ProduceRow
                key={item.id}
                icon={item.icon}
                title={item.name}
                  subtitle={price ? `${item.note} · ${price.label}` : item.note}
                  divider={idx > 0}
                  onPress={() => openDetails(item.name)}
                right={
                  added ? (
                    <StatusPill label="On list" variant="peak" />
                  ) : (
                    <PillButton
                      label="+ List"
                      small
                      variant="light"
                      onPress={() => addListItem(item.name)}
                    />
                  )
                }
              />
            );
          })}
        </View>

        {endingSoon.length > 0 ? (
          <>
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
                      onPress={() => openDetails(item.name)}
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
          </>
        ) : null}

        <SectionTitle>Out of season</SectionTitle>
        <View style={styles.list}>
            {outOfSeason.map((item, idx) => {
            const chosen = swaps[item.name];
            const price = item.blsSeriesId ? prices[item.blsSeriesId] : undefined;
            const baseSub = price ? `Imported · ${price.label}` : "Imported right now";
            return (
              <ProduceRow
                key={item.id}
                icon={item.icon}
                title={item.name}
                subtitle={chosen ? `Using ${formatSubstituteLabel(chosen)}` : baseSub}
                divider={idx > 0}
                onPress={() => openDetails(item.name)}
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
          </>
        ) : null}
        </ScrollView>
      <StatePicker
        visible={pickerOpen}
        current={stateCode}
        onPick={(code) => {
          setStateCode(code);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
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
    padding: 16,
  },
  priceNote: {
    color: colors.muted,
    fontSize: 13,
    marginTop: -4,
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
  pickActions: {
    flexDirection: "row",
    marginTop: 2,
  },
  list: {
    backgroundColor: colors.mint,
    borderRadius: 16,
    overflow: "hidden",
  },
});
