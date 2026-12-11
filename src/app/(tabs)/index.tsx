import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { CheckIcon, CloseIcon, PlusIcon } from "@/components/Icons";
import {
  PillButton,
  ScreenHeader,
  SectionTitle,
  StatusPill,
  ToastBanner,
} from "@/components/UI";
import { formatSubstituteLabel, useAppState } from "@/context/AppStateContext";
import { useAuth } from "@/context/AuthContext";
import {
  getCurrentMonth,
  getSeasonState,
  matchProduce,
} from "@/data/georgiaCalendar";
import { findMatchingRecall } from "@/data/swaps";
import { buildSuggestionPool, suggestItems } from "@/services/suggestions";
import { colors, fonts } from "@/theme";

export default function ShoppingListScreen() {
  const {
    lists,
    selectedListId,
    selectedList,
    createList,
    renameList,
    deleteList,
    selectList,
    addToList,
    toggleListItem,
    removeListItem,
    clearChecked,
    recalls,
    prices,
    toast,
    clearToast,
  } = useAppState();
  const { user, isGuest, signOut } = useAuth();
  const [query, setQuery] = useState("");
  const [newListName, setNewListName] = useState("");
  const [creating, setCreating] = useState(false);
  const [managing, setManaging] = useState(false);
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const month = getCurrentMonth();
  const guestList = lists.find((list) => list.id === "list-my") ?? lists[0];
  const activeList = isGuest ? guestList : selectedList;
  const visibleLists = isGuest && guestList ? [guestList] : lists;

  useEffect(() => {
    if (isGuest && guestList && selectedListId !== guestList.id) {
      selectList(guestList.id);
    }
  }, [guestList, isGuest, selectedListId, selectList]);

  useFocusEffect(
    React.useCallback(() => {
      clearToast();
      return () => clearToast();
    }, [clearToast])
  );

  const suggestionPool = useMemo(() => buildSuggestionPool(), []);
  const suggestions = useMemo(
    () => suggestItems(query, suggestionPool, (activeList?.items ?? []).map((i) => i.name)),
    [query, suggestionPool, activeList]
  );

  const handleAdd = (text?: string) => {
    const val = (text ?? query).trim();
    if (!val) return;
    addToList({ name: val });
    setQuery("");
  };

  const handleCreate = () => {
    const name = newListName.trim();
    if (!name) return;
    createList(name);
    setNewListName("");
    setCreating(false);
  };

  const handleRename = () => {
    const name = newListName.trim();
    if (!name) return;
    renameList(selectedListId, name);
    setNewListName("");
    setManaging(false);
  };

  const openManage = () => {
    setListMenuOpen(false);
    if (managing) {
      setManaging(false);
      return;
    }
    setNewListName("");
    setManaging(true);
  };

  const openCreate = () => {
    setListMenuOpen(false);
    setNewListName("");
    setCreating(true);
  };

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    await signOut();
    router.replace("/welcome");
  };

  const openSwap = (itemName: string) => {
    clearToast();
    router.push({ pathname: "/swap/[item]", params: { item: itemName } });
  };

  const openNotice = (recallId: string) => {
    clearToast();
    router.push({ pathname: "/recall/[id]", params: { id: recallId } });
  };

  const listItems = activeList?.items ?? [];
  const unchecked = listItems.filter((i) => !i.checked);
  const checked = listItems.filter((i) => i.checked);

  const recallItems = unchecked
    .map((item) => ({ item, recall: findMatchingRecall(item.name, recalls) }))
    .filter((x): x is { item: typeof x.item; recall: NonNullable<typeof x.recall> } =>
      Boolean(x.recall && !x.item.swappedTo)
    );

  // Recalled items stay visible in To buy too: the alert is prominent guidance,
  // but users may still want to keep the item on their shopping list.
  const regularUnchecked = unchecked;

  const swapCount = unchecked.filter((item) => {
    if (item.swappedTo) return false;
    if (findMatchingRecall(item.name, recalls)) return true;
    const prod = matchProduce(item.name);
    if (!prod) return false;
    const state = getSeasonState(prod, month);
    return state === "out_of_season" || state === "ending_soon";
  }).length;

  const chip = swapCount > 0 ? `${swapCount} to swap` : `${unchecked.length} left`;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Lift the header (and its account menu) above the add bar and list picker below it. */}
      <View style={styles.headerLayer}>
      <ScreenHeader
        title="Lists"
        chip={chip}
        right={
          <View style={styles.headerActions}>
            {isGuest ? (
              <Pressable
                onPress={() => router.push("/auth/login")}
                accessibilityLabel="Sign in"
                style={({ pressed }) => [styles.signInBtn, pressed && styles.pressed]}
              >
                <Text style={styles.signInBtnText}>Sign in</Text>
              </Pressable>
            ) : (
              <View style={styles.accountWrap}>
                <Pressable
                  onPress={() => setAccountMenuOpen((open) => !open)}
                  accessibilityLabel="Account menu"
                  style={({ pressed }) => [styles.accountTrigger, pressed && styles.pressed]}
                >
                  <Text style={styles.accountHeaderText} numberOfLines={1}>{user?.displayName || user?.email}</Text>
                  <Text style={styles.accountCaret}>{accountMenuOpen ? "▲" : "▼"}</Text>
                </Pressable>
                {accountMenuOpen ? (
                  <View style={styles.accountMenu}>
                    <Text style={styles.accountEmail} numberOfLines={1}>{user?.email}</Text>
                    <Pressable onPress={handleSignOut} style={({ pressed }) => [styles.accountMenuItem, pressed && styles.pressed]}>
                      <Text style={styles.accountMenuText}>Log out</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            )}
          </View>
        }
      />
      </View>

      <View style={styles.addWrap}>
        <View style={styles.addBar}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Add an item..."
            placeholderTextColor={colors.muted}
            returnKeyType="done"
            onSubmitEditing={() => handleAdd()}
            style={styles.input}
          />
          <Pressable
            onPress={() => handleAdd()}
            accessibilityLabel="Add item"
            style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
          >
            <PlusIcon />
          </Pressable>
        </View>

        {suggestions.length > 0 ? (
          <View style={styles.suggestRow}>
            {suggestions.map((name) => (
              <Pressable
                key={name}
                onPress={() => handleAdd(name)}
                style={({ pressed }) => [styles.suggestPill, pressed && styles.pressed]}
              >
                <Text style={styles.suggestText}>+ {name}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      {!isGuest ? <View style={styles.listPicker}>
        {
          <Pressable
            onPress={() => setListMenuOpen((v) => !v)}
            style={({ pressed }) => [styles.dropdown, pressed && styles.pressed]}
          >
            <Text style={styles.dropdownText}>{selectedList?.name ?? "Default List"}</Text>
            <Text style={styles.dropdownCaret}>{listMenuOpen ? "▲" : "▼"}</Text>
          </Pressable>
        }
        {listMenuOpen ? (
          <View style={styles.dropdownMenu}>
            {visibleLists.map((l) => {
              const selected = l.id === activeList?.id;
              return (
                <Pressable
                  key={l.id}
                  onPress={() => {
                    selectList(l.id);
                    setListMenuOpen(false);
                  }}
                  style={({ pressed }) => [
                    styles.dropdownItem,
                    selected && styles.dropdownItemSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.dropdownItemText, selected && styles.dropdownItemTextSelected]}>
                    {l.name}
                  </Text>
                  {selected ? <Text style={styles.dropdownCheck}>✓</Text> : null}
                </Pressable>
              );
            })}
            <Pressable
              onPress={openCreate}
              style={({ pressed }) => [styles.dropdownItem, styles.dropdownItemAdd, pressed && styles.pressed]}
            >
              <Text style={styles.dropdownItemAddText}>+ New list…</Text>
            </Pressable>
          </View>
        ) : null}
        <View style={styles.manageBelowPicker}>
          <Pressable
            onPress={openManage}
            accessibilityLabel="Manage list"
            style={({ pressed }) => [styles.manageBtn, pressed && styles.pressed]}
          >
            <Text style={styles.manageBtnText}>⚙ Manage list</Text>
          </Pressable>
        </View>
      </View> : null}

      {creating ? (
        <View style={styles.manageCard}>
          <Text style={styles.manageTitle}>New list</Text>
          <View style={styles.manageRow}>
            <TextInput
              value={newListName}
              onChangeText={setNewListName}
              placeholder="Name your list..."
              placeholderTextColor={colors.muted}
              returnKeyType="done"
              onSubmitEditing={handleCreate}
              style={styles.manageInput}
            />
            <PillButton label="Create" small onPress={handleCreate} />
          </View>
          <View style={styles.manageRow}>
            <PillButton label="Cancel" small variant="light" onPress={() => setCreating(false)} />
          </View>
        </View>
      ) : null}

      {managing ? (
        <View style={styles.manageCard}>
          <Text style={styles.manageTitle}>Manage {selectedList?.name ?? ""}</Text>
          <View style={styles.manageRow}>
            <Text style={styles.manageLabel}>Rename</Text>
            <TextInput
              value={newListName}
              onChangeText={setNewListName}
              placeholder={selectedList?.name ?? ""}
              placeholderTextColor={colors.muted}
              returnKeyType="done"
              onSubmitEditing={handleRename}
              style={styles.manageInput}
            />
            <PillButton label="Save" small onPress={handleRename} />
          </View>
          {lists.length > 1 ? (
            <View style={styles.manageRow}>
              <PillButton
                label="Delete this list"
                small
                variant="light"
                onPress={() => {
                  deleteList(selectedListId);
                  setManaging(false);
                }}
              />
              <PillButton label="Done" small variant="light" onPress={() => setManaging(false)} />
            </View>
          ) : (
            <View style={styles.manageRow}>
              <PillButton label="Done" small variant="light" onPress={() => setManaging(false)} />
            </View>
          )}
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {toast ? <ToastBanner message={toast} onDismiss={clearToast} /> : null}

        {recallItems.map(({ item, recall }) => (
          <View key={item.id} style={styles.alertCard}>
            <View style={styles.alertTop}>
              <Pressable
                onPress={() => toggleListItem(item.id)}
                hitSlop={8}
                style={styles.checkbox}
              />
              <Text style={styles.alertTitle}>
                {item.name}
                {visibleLists.length > 1 ? ` (in ${activeList?.name ?? ""})` : ""}
              </Text>
              <StatusPill label="Recalled" variant="alert" />
              <Pressable onPress={() => removeListItem(item.id)} hitSlop={8}>
                <CloseIcon color={colors.tomato} />
              </Pressable>
            </View>
            <Text style={styles.alertSub} numberOfLines={2}>
              {recall.reason}
            </Text>
            <View style={styles.alertActions}>
              <PillButton
                label="View notice"
                small
                variant="light"
                onPress={() => openNotice(recall.id)}
              />
              <PillButton label="Swap" small onPress={() => openSwap(item.name)} />
            </View>
          </View>
        ))}

        {regularUnchecked.length > 0 ? (
          <>
            <SectionTitle>To buy</SectionTitle>
            <View style={styles.list}>
              {unchecked.map((item, idx) => {
                  const prod = matchProduce(item.name);
                  const state = prod ? getSeasonState(prod, month) : null;
                  const needsSwap =
                    !item.swappedTo && (state === "out_of_season" || state === "ending_soon");
                  const subProd = item.swappedTo ? matchProduce(item.swappedTo) : undefined;
                  const priceObj = item.swappedTo
                    ? subProd?.blsSeriesId
                      ? prices[subProd.blsSeriesId]
                      : undefined
                    : prod?.blsSeriesId
                      ? prices[prod.blsSeriesId]
                      : undefined;

                  const statusText = item.swappedTo
                    ? `From ${item.name.toLowerCase()}`
                    : state === "peak"
                      ? "Peak in GA"
                      : state === "in_season"
                        ? "In season"
                        : state === "ending_soon"
                          ? "Ending soon"
                          : state === "out_of_season"
                            ? "Out of season"
                            : "Grocery item";

                  const subtitle = priceObj ? `${statusText} · ${priceObj.label}` : statusText;

                  return (
                    <View key={item.id} style={[styles.row, idx > 0 && styles.rowDivider]}>
                      <Pressable
                        onPress={() => toggleListItem(item.id)}
                        hitSlop={8}
                        style={styles.checkbox}
                      />
                      <Pressable onPress={() => openSwap(item.name)} style={styles.rowBody}>
                        <Text style={styles.rowTitle}>{item.swappedTo || item.name}</Text>
                        <Text style={styles.rowSub}>{subtitle}</Text>
                      </Pressable>
                      {item.swappedTo ? (
                        <Pressable onPress={() => openSwap(item.name)}>
                          <StatusPill
                            label={`Swapped · ${formatSubstituteLabel(item.swappedTo)}`}
                            variant="peak"
                          />
                        </Pressable>
                      ) : needsSwap ? (
                        <PillButton label="Swap" small onPress={() => openSwap(item.name)} />
                      ) : state === "peak" || state === "in_season" ? (
                        <StatusPill label={state === "peak" ? "Peak" : "In season"} variant="peak" />
                      ) : null}
                      <Pressable onPress={() => removeListItem(item.id)} hitSlop={8}>
                        <CloseIcon />
                      </Pressable>
                    </View>
                  );
              })}
            </View>
          </>
        ) : recallItems.length === 0 ? (
          <Text style={styles.empty}>Your list is empty. Add produce above or from Seasonal.</Text>
        ) : null}

        {checked.length > 0 ? (
          <>
            <View style={styles.cartHeader}>
              <SectionTitle>In cart</SectionTitle>
              <PillButton label="Clear checked" small variant="light" onPress={clearChecked} />
            </View>
            <View style={styles.list}>
              {checked.map((item, idx) => (
                <View key={item.id} style={[styles.row, idx > 0 && styles.rowDivider]}>
                  <Pressable
                    onPress={() => toggleListItem(item.id)}
                    hitSlop={8}
                    style={[styles.checkbox, styles.checkboxChecked]}
                  >
                    <CheckIcon />
                  </Pressable>
                  <Pressable onPress={() => toggleListItem(item.id)} style={styles.rowBody}>
                    <Text style={styles.checkedTitle}>{item.swappedTo || item.name}</Text>
                  </Pressable>
                  <Pressable onPress={() => removeListItem(item.id)} hitSlop={8}>
                    <CloseIcon />
                  </Pressable>
                </View>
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
  addWrap: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 8,
  },
  addBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.mint,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: colors.line,
    paddingLeft: 16,
    paddingRight: 5,
    paddingVertical: 5,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.ink,
    paddingVertical: 6,
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  suggestRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  suggestPill: {
    backgroundColor: colors.mint,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  suggestText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.forest,
  },
  listPicker: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 20,
  },
  manageBtn: {
    backgroundColor: colors.mint,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  accountHeaderText: {
    maxWidth: 130,
    color: colors.green,
    fontSize: 13,
    fontWeight: "700",
  },
  signInBtn: {
    backgroundColor: colors.forest,
    borderRadius: 99,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  signInBtnText: {
    color: colors.paper,
    fontSize: 13,
    fontWeight: "700",
  },
  accountWrap: {
    position: "relative",
  },
  headerLayer: {
    // Later siblings paint on top by default, so the open account menu was hidden
    // behind the add bar. This puts the whole header in front of them.
    position: "relative",
    zIndex: 30,
    elevation: 30,
  },
  accountTrigger: {
    alignItems: "center",
    backgroundColor: colors.mint,
    borderColor: colors.line,
    borderRadius: 99,
    borderWidth: 1,
    flexDirection: "row",
    gap: 5,
    maxWidth: 150,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  accountCaret: {
    color: colors.green,
    fontSize: 9,
  },
  accountMenu: {
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 4,
    minWidth: 150,
    padding: 6,
    position: "absolute",
    right: 0,
    top: 42,
    zIndex: 20,
  },
  accountEmail: {
    color: colors.muted,
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  accountMenuItem: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 9,
  },
  accountMenuText: {
    color: colors.tomato,
    fontSize: 14,
    fontWeight: "700",
  },
  manageBelowPicker: {
    alignItems: "flex-end",
    marginTop: 6,
  },
  manageBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.forest,
  },
  dropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.mint,
    borderRadius: 99,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colors.line,
  },
  dropdownStatic: {
    backgroundColor: colors.mint,
    borderColor: colors.line,
    borderRadius: 99,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  dropdownText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
  },
  dropdownCaret: {
    marginLeft: 8,
    fontSize: 11,
    color: colors.forest,
  },
  dropdownMenu: {
    marginTop: 6,
    backgroundColor: colors.paper,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  dropdownItemSelected: {
    backgroundColor: colors.paper,
  },
  dropdownItemText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: colors.ink,
  },
  dropdownItemTextSelected: {
    color: colors.ink,
    fontWeight: "700",
  },
  dropdownCheck: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "700",
    color: colors.forest,
  },
  dropdownItemAdd: {
    backgroundColor: colors.mint,
  },
  dropdownItemAddText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    color: colors.forest,
  },
  manageCard: {
    backgroundColor: colors.mint,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    marginBottom: 8,
  },
  manageTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
  },
  manageLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.ink,
  },
  accountLabel: {
    flex: 1,
    color: colors.muted,
    fontSize: 12,
  },
  manageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  manageInput: {
    flex: 1,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.paper,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  favHeader: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  favLabel: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: colors.tomato,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 12,
  },
  alertCard: {
    backgroundColor: colors.tomatoTint,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  alertTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  alertTitle: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 19,
    fontWeight: "700",
    color: colors.ink,
  },
  alertSub: {
    fontSize: 14,
    lineHeight: 19,
    color: colors.ink,
    paddingLeft: 34,
  },
  alertActions: {
    flexDirection: "row",
    gap: 8,
    paddingLeft: 34,
  },
  list: {
    backgroundColor: colors.mint,
    borderRadius: 16,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.forest,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: colors.forest,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.ink,
  },
  rowSub: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 1,
  },
  cartHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  checkedTitle: {
    fontSize: 16,
    color: colors.muted,
    textDecorationLine: "line-through",
  },
  empty: {
    fontSize: 15,
    color: colors.muted,
    paddingVertical: 8,
  },
  pressed: {
    opacity: 0.78,
  },
});
