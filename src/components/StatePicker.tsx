import React, { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MISSING_STATES_NOTE, REGIONS, STATES } from "@/data/regions";
import { colors, fonts } from "@/theme";

export function StatePicker({
  visible,
  current,
  onPick,
  onClose,
}: {
  visible: boolean;
  current: string;
  onPick: (code: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const norm = query.trim().toLowerCase();
    if (!norm) return STATES;
    return STATES.filter(
      (st) => st.name.toLowerCase().includes(norm) || st.code.toLowerCase() === norm
    );
  }, [query]);

  const pick = (code: string) => {
    setQuery("");
    onPick(code);
  };

  const close = () => {
    setQuery("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close}>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.head}>
          <Text style={styles.title}>Choose your state</Text>
          <Pressable
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel="Close state picker"
            style={({ pressed }) => [styles.doneBtn, pressed && styles.pressed]}
          >
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search states..."
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          style={styles.search}
          accessibilityLabel="Search states"
        />
        <FlatList
          data={rows}
          keyExtractor={(st) => st.code}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listPad}
          renderItem={({ item: st }) => (
            <Pressable
              onPress={() => pick(st.code)}
              accessibilityRole="button"
              accessibilityLabel={`${st.name}, ${REGIONS[st.region].name}`}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.rowText}>
                <Text style={styles.rowName}>{st.name}</Text>
                <Text style={styles.rowSub}>{REGIONS[st.region].name}</Text>
              </View>
              {st.code === current ? <Text style={styles.check}>✓</Text> : null}
            </Pressable>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No state matches that search.</Text>}
          ListFooterComponent={<Text style={styles.foot}>{MISSING_STATES_NOTE}</Text>}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
  },
  title: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 24,
    fontWeight: "700",
    color: colors.forest,
  },
  doneBtn: {
    backgroundColor: colors.mint,
    borderRadius: 99,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  doneText: {
    color: colors.forest,
    fontSize: 15,
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.7,
  },
  search: {
    backgroundColor: colors.mint,
    borderColor: colors.line,
    borderRadius: 99,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 16,
    marginHorizontal: 20,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  listPad: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  row: {
    alignItems: "center",
    borderBottomColor: colors.line,
    borderBottomWidth: 1,
    flexDirection: "row",
    paddingVertical: 13,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "700",
  },
  rowSub: {
    color: colors.muted,
    fontSize: 13,
  },
  check: {
    color: colors.green,
    fontSize: 20,
    fontWeight: "800",
  },
  empty: {
    color: colors.muted,
    fontSize: 15,
    paddingVertical: 16,
  },
  foot: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    paddingTop: 14,
  },
});
