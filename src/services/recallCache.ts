import AsyncStorage from "@react-native-async-storage/async-storage";
import type { RecallItem } from "@/types";

const CACHE_KEY = "recalls-cache-v1";

function isValidRecallList(value: unknown): value is RecallItem[] {
  if (!Array.isArray(value) || value.length === 0) return false;
  return value.every(
    (item) =>
      item !== null &&
      typeof item === "object" &&
      typeof (item as RecallItem).id === "string" &&
      typeof (item as RecallItem).title === "string" &&
      typeof (item as RecallItem).rawDate === "string"
  );
}

export function relativeTimeLabel(savedAt?: number): string {
  if (!savedAt || savedAt <= 0) return "a recent fetch";
  const diffMs = Date.now() - savedAt;
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(savedAt).toISOString().slice(0, 10);
}

export async function loadRecallsCache(): Promise<{ recalls: RecallItem[]; savedAt: number } | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (parsed !== null && typeof parsed === "object" && "recalls" in (parsed as object)) {
      const wrapper = parsed as { savedAt?: unknown; recalls: unknown };
      if (isValidRecallList(wrapper.recalls) && typeof wrapper.savedAt === "number") {
        return { recalls: wrapper.recalls, savedAt: wrapper.savedAt };
      }
    }
    // Also accept a bare list (older cache format) with no timestamp.
    if (isValidRecallList(parsed)) {
      return { recalls: parsed, savedAt: 0 };
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveRecallsCache(
  recalls: RecallItem[],
  savedAt?: number
): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: savedAt ?? Date.now(), recalls }));
  } catch {
    // Storage failure shouldn't break a successful live fetch.
  }
}
