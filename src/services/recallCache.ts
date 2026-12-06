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

export async function loadRecallsCache(): Promise<RecallItem[] | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidRecallList(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveRecallsCache(recalls: RecallItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(recalls));
  } catch {
    // Storage failure shouldn't break a successful live fetch.
  }
}
