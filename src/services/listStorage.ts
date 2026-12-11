import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ShoppingListItem, ShoppingList } from "@/types";

const STORAGE_KEY = "lists-v1";

/**
 * The single persisted document for all shopping lists.
 * One doc (not per-list keys) so it ports to one Firestore doc/collection later.
 */
export type ListsDoc = {
  selectedListId: string;
  lists: ShoppingList[];
  /** True once the starter items have been folded into a "Default List". */
  migrated: boolean;
  updatedAt?: number;
};

export interface ListStorage {
  load(): Promise<ListsDoc | null>;
  save(doc: ListsDoc): Promise<void>;
}

function isValidList(value: unknown): value is ShoppingList {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof (value as ShoppingList).id === "string" &&
    typeof (value as ShoppingList).name === "string" &&
    Array.isArray((value as ShoppingList).items)
  );
}

export function isValidDoc(value: unknown): value is ListsDoc {
  if (value === null || typeof value !== "object") return false;
  const doc = value as ListsDoc;
  return (
    typeof doc.selectedListId === "string" &&
    Array.isArray(doc.lists) &&
    doc.lists.length > 0 &&
    doc.lists.every(isValidList) &&
    typeof doc.migrated === "boolean"
  );
}

export class AsyncStorageListStorage implements ListStorage {
  private readonly key: string;

  constructor(key = STORAGE_KEY) {
    this.key = key;
  }

  async load(): Promise<ListsDoc | null> {
    try {
      const raw = await AsyncStorage.getItem(this.key);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      return isValidDoc(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  async save(doc: ListsDoc): Promise<void> {
    try {
      await AsyncStorage.setItem(this.key, JSON.stringify(doc));
    } catch {
      // A storage failure shouldn't crash a list mutation; the in-memory state is source of truth.
    }
  }
}

/**
 * One-time migration: fold a flat list of starter items into a default "Default List".
 * The caller stores a `migrated: true` flag so this only ever runs once.
 */
export function migrateLegacyList(items: ShoppingListItem[]): ShoppingList {
  return {
    id: "list-my",
    name: "Default List",
    items,
  };
}
