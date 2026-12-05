import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { REGION } from "@/data/seasonal";
import { FALLBACK_RECALLS, fetchRecalls } from "@/services/recalls";
import type { RecallItem } from "@/types";

type AppState = {
  swaps: Record<string, string>;
  setSwap: (item: string, substitute: string) => void;
  removeSwap: (item: string) => void;
  clearSwaps: () => void;
  toast: string | null;
  clearToast: () => void;
  recalls: RecallItem[];
  recallsLoading: boolean;
  recallsLive: boolean;
  refreshRecalls: () => Promise<void>;
};

const AppStateContext = createContext<AppState | null>(null);

export function formatSubstituteLabel(name: string) {
  return name.toLowerCase().replace("english", "English");
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [swaps, setSwaps] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [recalls, setRecalls] = useState<RecallItem[]>(FALLBACK_RECALLS);
  const [recallsLoading, setRecallsLoading] = useState(true);
  const [recallsLive, setRecallsLive] = useState(false);

  const refreshRecalls = useCallback(async () => {
    setRecallsLoading(true);
    const res = await fetchRecalls(REGION.state, REGION.stateCode);
    setRecalls(res.recalls);
    setRecallsLive(res.isLive);
    setRecallsLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void fetchRecalls(REGION.state, REGION.stateCode).then((res) => {
      if (!active) return;
      setRecalls(res.recalls);
      setRecallsLive(res.isLive);
      setRecallsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const setSwap = useCallback((item: string, substitute: string) => {
    setSwaps((prev) => ({ ...prev, [item]: substitute }));
    setToast(`Swapped to ${formatSubstituteLabel(substitute)}`);
  }, []);

  const removeSwap = useCallback((item: string) => {
    setSwaps((prev) => {
      const next = { ...prev };
      delete next[item];
      return next;
    });
    setToast(null);
  }, []);

  const clearSwaps = useCallback(() => {
    setSwaps({});
    setToast(null);
  }, []);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        swaps,
        setSwap,
        removeSwap,
        clearSwaps,
        toast,
        clearToast,
        recalls,
        recallsLoading,
        recallsLive,
        refreshRecalls,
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
