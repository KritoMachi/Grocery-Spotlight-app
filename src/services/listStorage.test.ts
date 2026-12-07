import {
  AsyncStorageListStorage,
  ListStorage,
  migrateLegacyList,
  type ListsDoc,
} from "@/services/listStorage";
import type { ShoppingListItem, ShoppingList } from "@/types";
import { clearMockStorage, setMockStorageItem } from "@/services/__mocks__/async-storage";

const STORAGE_KEY = "lists-v1";

function makeItem(id: string, name: string, extra: Partial<ShoppingListItem> = {}): ShoppingListItem {
  return { id, name, checked: false, ...extra };
}

function makeList(id: string, name: string, items: ShoppingListItem[] = []): ShoppingList {
  return { id, name, items };
}

let storage: ListStorage;

beforeEach(() => {
  clearMockStorage();
  storage = new AsyncStorageListStorage();
});

describe("AsyncStorageListStorage", () => {
  it("returns null when nothing is stored", async () => {
    await expect(storage.load()).resolves.toBeNull();
  });

  it("round-trips a saved document", async () => {
    const doc: ListsDoc = {
      selectedListId: "list-2",
      lists: [makeList("list-1", "Default List", [makeItem("a", "Tomatoes")]), makeList("list-2", "Party")],
      migrated: true,
    };
    await storage.save(doc);
    await expect(storage.load()).resolves.toEqual(doc);
  });

  it("returns null when the stored payload is corrupt", async () => {
    setMockStorageItem(STORAGE_KEY, "{not json");
    await expect(storage.load()).resolves.toBeNull();
  });

  it("returns null when the stored payload is not a lists doc", async () => {
    setMockStorageItem(STORAGE_KEY, JSON.stringify({ hello: "world" }));
    await expect(storage.load()).resolves.toBeNull();
  });

  it("returns null when the doc has no usable lists", async () => {
    setMockStorageItem(STORAGE_KEY, JSON.stringify({ selectedListId: "x", lists: [], migrated: true }));
    await expect(storage.load()).resolves.toBeNull();
  });

  it("keeps account-scoped list documents separate", async () => {
    const accountA = new AsyncStorageListStorage("lists-v1-user-a");
    const accountB = new AsyncStorageListStorage("lists-v1-user-b");
    const doc: ListsDoc = {
      selectedListId: "list-my",
      lists: [makeList("list-my", "Default List", [makeItem("a", "Tomatoes")])],
      migrated: true,
    };

    await accountA.save(doc);
    await expect(accountA.load()).resolves.toEqual(doc);
    await expect(accountB.load()).resolves.toBeNull();
  });
});

describe("migrateLegacyList", () => {
  it("wraps starter items in a 'Default List' with a stable id", () => {
    const items = [makeItem("init-1", "Collard greens"), makeItem("init-2", "Sweet potatoes")];
    const list = migrateLegacyList(items);
    expect(list.name).toBe("Default List");
    expect(list.id).toBe("list-my");
    expect(list.items).toEqual(items);
  });

  it("keeps item ids and fields intact", () => {
    const items = [makeItem("init-3", "Strawberries", { checked: true, favorite: true })];
    const list = migrateLegacyList(items);
    expect(list.items[0]).toEqual(items[0]);
  });

  it("produces an empty (but valid) list for empty input", () => {
    const list = migrateLegacyList([]);
    expect(list.name).toBe("Default List");
    expect(list.items).toEqual([]);
  });
});
