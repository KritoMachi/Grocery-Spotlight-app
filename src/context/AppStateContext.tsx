import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { matchProduce } from "@/data/georgiaCalendar";
import { getRegionHeader, produceFor, stateInfo } from "@/data/regions";
import { FALLBACK_PRICES, fetchBlsPrices } from "@/services/prices";
import { fetchRecalls, type RecallOrigin } from "@/services/recalls";
import { AsyncStorageListStorage, migrateLegacyList } from "@/services/listStorage";
import type { ListStorage } from "@/services/listStorage";
import { FirestoreListStorage } from "@/services/firestoreListStorage";
import { hasFirebase } from "@/services/firebaseConfig";
import { SyncedListStorage } from "@/services/syncedListStorage";
import { useAuth } from "@/context/AuthContext";
import type { PriceInfo, ProduceEntry, ProduceScope, RecallItem, ShoppingList } from "@/types";

type AppState = {
  lists: ShoppingList[];
  selectedListId: string;
  selectedList: ShoppingList | undefined;
  createList: (name: string) => void;
  renameList: (id: string, name: string) => void;
  deleteList: (id: string) => void;
  selectList: (id: string) => void;
  addToList: (item: { name: string; quantity?: string }) => void;
  addListItem: (name: string) => void;
  toggleListItem: (id: string) => void;
  removeListItem: (id: string) => void;
  toggleFavorite: (id: string) => void;
  clearChecked: () => void;
  clearListData: () => void;
  isOnList: (name: string) => boolean;
  swaps: Record<string, string>;
  setSwap: (item: string, substitute: string) => void;
  removeSwap: (item: string) => void;
  toast: string | null;
  clearToast: () => void;
  recalls: RecallItem[];
  recallsLoading: boolean;
  recallsOrigin: RecallOrigin;
  recallsSavedAt?: number;
  refreshRecalls: () => Promise<void>;
  prices: Record<string, PriceInfo>;
  pricesLive: boolean;
  stateCode: string;
  setStateCode: (code: string) => void;
  region: ReturnType<typeof getRegionHeader>;
  produce: ProduceEntry[];
  scope: ProduceScope;
};

const STARTER_ITEMS = [
  { id: "init-1", name: "Collard greens", checked: false },
  { id: "init-2", name: "Sweet potatoes", checked: false },
  { id: "init-3", name: "Strawberries", checked: false },
  { id: "init-4", name: "Tomatoes", checked: false },
  { id: "init-5", name: "Acorn squash", checked: false },
  { id: "init-6", name: "Blueberries", checked: false },
];

const REGION_KEY = "region-v1";

const AppStateContext = createContext<AppState | null>(null);

export function formatSubstituteLabel(name: string) {
  return name.toLowerCase().replace("english", "English");
}

function sameItemName(a: string, b: string, list: ProduceEntry[]): boolean {
  const normA = a.trim().toLowerCase();
  const normB = b.trim().toLowerCase();
  if (normA === normB) return true;
  const prodA = matchProduce(a, list);
  const prodB = matchProduce(b, list);
  return Boolean(prodA && prodB && prodA.id === prodB.id);
}

function newItemId() {
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const storageKey = user ? `lists-v1-user-${user.id}` : "lists-v1";
  const userId = user?.id;
  const listStorage = useMemo<ListStorage>(() => {
    const localSt = new AsyncStorageListStorage(storageKey);
    if (userId && hasFirebase) {
      return new SyncedListStorage(localSt, new FirestoreListStorage(userId));
    }
    return localSt;
  }, [storageKey, userId]);
  const [hydratedStorageKey, setHydratedStorageKey] = useState<string | null>(null);
  // First run: no saved doc, so start from the starter items folded into "Default List".
  const [lists, setLists] = useState<ShoppingList[]>(() => [migrateLegacyList(STARTER_ITEMS)]);
  const listsRef = useRef(lists);
  const [selectedListId, setSelectedListId] = useState<string>(() => "list-my");
  const [toast, setToast] = useState<string | null>(null);
  const [recalls, setRecalls] = useState<RecallItem[]>([]);
  const [recallsLoading, setRecallsLoading] = useState(true);
  const [recallsOrigin, setRecallsOrigin] = useState<RecallOrigin>("live");
  const [recallsSavedAt, setRecallsSavedAt] = useState<number | undefined>(undefined);
  const [prices, setPrices] = useState<Record<string, PriceInfo>>(FALLBACK_PRICES);
  const [pricesLive, setPricesLive] = useState(false);

  useEffect(() => {
    listsRef.current = lists;
  }, [lists]);

  const [stateCode, setStateCodeRaw] = useState("GA");
  const region = getRegionHeader(undefined, stateCode);
  const produce = useMemo(() => produceFor(stateCode), [stateCode]);
  const scope = useMemo<ProduceScope>(() => ({ produce, stateCode }), [produce, stateCode]);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(REGION_KEY)
      .then((saved) => {
        if (active && saved && stateInfo(saved)) setStateCodeRaw(saved);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const setStateCode = useCallback((code: string) => {
    if (!stateInfo(code)) return;
    setStateCodeRaw(code);
    void AsyncStorage.setItem(REGION_KEY, code).catch(() => undefined);
  }, []);

  // Hydrate the guest or account-specific document whenever auth ownership changes.
  useEffect(() => {
    let active = true;
    void listStorage.load().then((doc) => {
      if (!active) return;
      if (doc) {
        setLists(doc.lists);
        setSelectedListId(doc.lists.some((l) => l.id === doc.selectedListId) ? doc.selectedListId : doc.lists[0].id);
      } else if (user) {
        // A newly created local account starts with the current guest list, then
        // write-through saves it under the account's own key.
        setSelectedListId((current) => listsRef.current.some((list) => list.id === current) ? current : listsRef.current[0].id);
      } else {
        setLists([migrateLegacyList(STARTER_ITEMS)]);
        setSelectedListId("list-my");
      }
      setHydratedStorageKey(storageKey);
    });
    return () => {
      active = false;
    };
  }, [listStorage, storageKey, user]);

  // Write-through: persist the whole document whenever the lists or selection change.
  useEffect(() => {
    if (hydratedStorageKey !== storageKey) return;
    void listStorage.save({ selectedListId, lists, migrated: true });
  }, [hydratedStorageKey, listStorage, lists, selectedListId, storageKey]);

  const selectedList = lists.find((l) => l.id === selectedListId) ?? lists[0];

  // Update the items of one list (by id) via a pure transform.
  const updateList = useCallback((id: string, fn: (items: ShoppingList["items"]) => ShoppingList["items"]) => {
    setLists((prev) => prev.map((l) => (l.id === id ? { ...l, items: fn(l.items) } : l)));
  }, []);

  const createList = useCallback((rawName: string) => {
    const name = rawName.trim();
    if (!name) return;
    const id = newId("list");
    setLists((prev) => [...prev, { id, name, items: [] }]);
    setSelectedListId(id);
    setToast(`Created list "${name}"`);
  }, []);

  const renameList = useCallback((id: string, rawName: string) => {
    const name = rawName.trim();
    if (!name) return;
    setLists((prev) => prev.map((l) => (l.id === id ? { ...l, name } : l)));
    setToast(`Renamed to "${name}"`);
  }, []);

  const deleteList = useCallback(
    (id: string) => {
      const target = lists.find((l) => l.id === id);
      if (!target) return;
      if (lists.length <= 1) {
        setToast("Can't delete your only list");
        return;
      }
      Alert.alert(
        "Delete list?",
        `Delete "${target.name}" and its ${target.items.length} item${target.items.length === 1 ? "" : "s"}?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => {
              setLists((prev) => {
                const next = prev.filter((l) => l.id !== id);
                if (id === selectedListId && next.length > 0) {
                  setSelectedListId(next[0].id);
                }
                return next;
              });
              setToast("List deleted");
            },
          },
        ]
      );
    },
    [lists, selectedListId]
  );

  const selectList = useCallback((id: string) => {
    setSelectedListId(id);
  }, []);

  const addToList = useCallback(
    (item: { name: string; quantity?: string }) => {
      const trimmed = item.name.trim();
      if (!trimmed || !selectedList) return;
      // Produce names resolve to the curated entry (keeps season/price/swap);
      // anything else is added as a plain item, so any name works.
      const matched = matchProduce(trimmed, produce);
      const displayName = matched ? matched.name : trimmed;

      updateList(selectedList.id, (items) => {
        const existing = items.find((i) => sameItemName(i.name, displayName, produce));
        if (existing) {
          return items.map((i) => (i.id === existing.id ? { ...i, checked: false } : i));
        }
        return [{ id: newItemId(), name: displayName, checked: false }, ...items];
      });
      setToast(`Added ${displayName.toLowerCase()} to ${selectedList.name}`);
    },
    [selectedList, updateList, produce]
  );

  const toggleListItem = useCallback(
    (id: string) => {
      if (!selectedList) return;
      updateList(selectedList.id, (items) =>
        items.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
      );
    },
    [selectedList, updateList]
  );

  const removeListItem = useCallback(
    (id: string) => {
      if (!selectedList) return;
      updateList(selectedList.id, (items) => items.filter((item) => item.id !== id));
    },
    [selectedList, updateList]
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      if (!selectedList) return;
      updateList(selectedList.id, (items) =>
        items.map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item))
      );
    },
    [selectedList, updateList]
  );

  const clearChecked = useCallback(() => {
    if (!selectedList) return;
    updateList(selectedList.id, (items) => items.filter((item) => !item.checked));
  }, [selectedList, updateList]);

  const clearListData = useCallback(() => {
    const defaultList = migrateLegacyList([]);
    setLists([defaultList]);
    setSelectedListId(defaultList.id);
    setToast(null);
  }, []);

  // True if the item is in the SELECTED list (the seasonal tab's "On list" state uses this).
  const isOnList = useCallback(
    (name: string) =>
      Boolean(selectedList?.items.some((item) => sameItemName(item.name, name, produce))),
    [selectedList, produce]
  );

  // Swap map rebuilt from the SELECTED list so the swap screen reflects the list you're viewing.
  const swaps = useMemo(() => {
    const map: Record<string, string> = {};
    if (selectedList) {
      for (const item of selectedList.items) {
        if (item.swappedTo) {
          map[item.name] = item.swappedTo;
        }
      }
    }
    return map;
  }, [selectedList]);

  const setSwap = useCallback(
    (itemName: string, substitute: string) => {
      setLists((prev) =>
        prev.map((l) => {
          const idx = l.items.findIndex((i) => sameItemName(i.name, itemName, produce));
          if (idx !== -1) {
            return {
              ...l,
              items: l.items.map((i, k) => (k === idx ? { ...i, swappedTo: substitute, checked: false } : i)),
            };
          }
          return l;
        })
      );
      setToast(`Swapped to ${formatSubstituteLabel(substitute)}`);
    },
    [produce]
  );

  const removeSwap = useCallback((itemName: string) => {
    setLists((prev) =>
      prev.map((l) => ({
        ...l,
        items: l.items.map((i) => (sameItemName(i.name, itemName, produce) ? { ...i, swappedTo: undefined } : i)),
      }))
    );
    setToast(null);
  }, [produce]);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  // Alias so existing callers (e.g. the seasonal tab) keep working unchanged.
  const addListItem = useCallback(
    (name: string) => addToList({ name }),
    [addToList]
  );

  const refreshRecalls = useCallback(async () => {
    setRecallsLoading(true);
    const res = await fetchRecalls(region.state, region.stateCode);
    setRecalls(res.recalls);
    setRecallsOrigin(res.origin);
    setRecallsSavedAt(res.savedAt);
    setRecallsLoading(false);
  }, [region.state, region.stateCode]);

  useEffect(() => {
    let active = true;
    void fetchRecalls(region.state, region.stateCode).then((res) => {
      if (!active) return;
      setRecalls(res.recalls);
      setRecallsOrigin(res.origin);
      setRecallsSavedAt(res.savedAt);
      setRecallsLoading(false);
    });
    void fetchBlsPrices().then((res) => {
      if (!active) return;
      setPrices(res.prices);
      setPricesLive(res.isLive);
    });
    return () => {
      active = false;
    };
  }, [region.state, region.stateCode]);

  return (
    <AppStateContext.Provider
      value={{
        lists,
        selectedListId,
        selectedList,
        createList,
        renameList,
        deleteList,
        selectList,
        addToList,
        addListItem,
        toggleListItem,
        removeListItem,
        toggleFavorite,
        clearChecked,
        clearListData,
        isOnList,
        swaps,
        setSwap,
        removeSwap,
        toast,
        clearToast,
        recalls,
        recallsLoading,
        recallsOrigin,
        recallsSavedAt,
        refreshRecalls,
        prices,
        pricesLive,
        stateCode,
        setStateCode,
        region,
        produce,
        scope,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
