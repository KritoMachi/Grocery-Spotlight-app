import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getRegionHeader, matchProduce } from "@/data/georgiaCalendar";
import { FALLBACK_PRICES, fetchBlsPrices } from "@/services/prices";
import { fetchRecalls, type RecallOrigin } from "@/services/recalls";
import type { PriceInfo, RecallItem, ShoppingListItem } from "@/types";

type AppState = {
  listItems: ShoppingListItem[];
  addListItem: (name: string) => void;
  toggleListItem: (id: string) => void;
  removeListItem: (id: string) => void;
  clearChecked: () => void;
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
};

const INITIAL_LIST: ShoppingListItem[] = [
  { id: "init-1", name: "Collard greens", checked: false },
  { id: "init-2", name: "Sweet potatoes", checked: false },
  { id: "init-3", name: "Strawberries", checked: false },
  { id: "init-4", name: "Tomatoes", checked: false },
  { id: "init-5", name: "Acorn squash", checked: false },
  { id: "init-6", name: "Blueberries", checked: false },
];

const AppStateContext = createContext<AppState | null>(null);

export function formatSubstituteLabel(name: string) {
  return name.toLowerCase().replace("english", "English");
}

function sameItemName(a: string, b: string): boolean {
  const normA = a.trim().toLowerCase();
  const normB = b.trim().toLowerCase();
  if (normA === normB) return true;
  const prodA = matchProduce(a);
  const prodB = matchProduce(b);
  return Boolean(prodA && prodB && prodA.id === prodB.id);
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [listItems, setListItems] = useState<ShoppingListItem[]>(INITIAL_LIST);
  const [toast, setToast] = useState<string | null>(null);
  const [recalls, setRecalls] = useState<RecallItem[]>([]);
  const [recallsLoading, setRecallsLoading] = useState(true);
  const [recallsOrigin, setRecallsOrigin] = useState<RecallOrigin>("live");
  const [recallsSavedAt, setRecallsSavedAt] = useState<number | undefined>(undefined);
  const [prices, setPrices] = useState<Record<string, PriceInfo>>(FALLBACK_PRICES);
  const [pricesLive, setPricesLive] = useState(false);

  const region = getRegionHeader();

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

  const swaps = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of listItems) {
      if (item.swappedTo) {
        map[item.name] = item.swappedTo;
      }
    }
    return map;
  }, [listItems]);

  const addListItem = useCallback((rawName: string) => {
    const trimmed = rawName.trim();
    if (!trimmed) return;
    const matched = matchProduce(trimmed);
    const displayName = matched ? matched.name : trimmed;

    setListItems((prev) => {
      const existing = prev.find((i) => sameItemName(i.name, displayName));
      if (existing) {
        return prev.map((i) => (i.id === existing.id ? { ...i, checked: false } : i));
      }
      return [
        { id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: displayName, checked: false },
        ...prev,
      ];
    });
    setToast(`Added ${displayName.toLowerCase()} to list`);
  }, []);

  const toggleListItem = useCallback((id: string) => {
    setListItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  }, []);

  const removeListItem = useCallback((id: string) => {
    setListItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearChecked = useCallback(() => {
    setListItems((prev) => prev.filter((item) => !item.checked));
  }, []);

  const isOnList = useCallback(
    (name: string) => listItems.some((item) => sameItemName(item.name, name)),
    [listItems]
  );

  const setSwap = useCallback((itemName: string, substitute: string) => {
    setListItems((prev) => {
      const idx = prev.findIndex((i) => sameItemName(i.name, itemName));
      if (idx !== -1) {
        return prev.map((i, k) =>
          k === idx ? { ...i, swappedTo: substitute, checked: false } : i
        );
      }
      return [
        {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: itemName,
          checked: false,
          swappedTo: substitute,
        },
        ...prev,
      ];
    });
    setToast(`Swapped to ${formatSubstituteLabel(substitute)}`);
  }, []);

  const removeSwap = useCallback((itemName: string) => {
    setListItems((prev) =>
      prev.map((i) => (sameItemName(i.name, itemName) ? { ...i, swappedTo: undefined } : i))
    );
    setToast(null);
  }, []);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        listItems,
        addListItem,
        toggleListItem,
        removeListItem,
        clearChecked,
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
