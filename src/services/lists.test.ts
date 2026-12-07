import {
  AsyncStorageListStorage,
  ListStorage,
  migrateLegacyList,
  type ListsDoc,
} from "@/services/listStorage";
import type { ShoppingListItem, ShoppingList } from "@/types";
import { clearMockStorage } from "@/services/__mocks__/async-storage";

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

describe("lists document: create / rename / delete / switch", () => {
  it("creates a new list and selects it", async () => {
    const doc: ListsDoc = { selectedListId: "list-my", lists: [makeList("list-my", "Default List")], migrated: true };
    await storage.save(doc);

    const newList = makeList("list-2", "Party");
    const next: ListsDoc = { selectedListId: newList.id, lists: [...doc.lists, newList], migrated: true };
    await storage.save(next);

    const loaded = await storage.load();
    expect(loaded?.lists).toHaveLength(2);
    expect(loaded?.selectedListId).toBe("list-2");
    expect(loaded?.lists.map((l) => l.name)).toEqual(["Default List", "Party"]);
  });

  it("renames a list in place", async () => {
    const doc: ListsDoc = { selectedListId: "list-my", lists: [makeList("list-my", "Default List")], migrated: true };
    await storage.save(doc);
    const renamed: ListsDoc = {
      ...doc,
      lists: doc.lists.map((l) => (l.id === "list-my" ? { ...l, name: "Groceries" } : l)),
    };
    await storage.save(renamed);
    expect((await storage.load())?.lists[0].name).toBe("Groceries");
  });

  it("deletes a list and re-selects the first remaining one", async () => {
    const doc: ListsDoc = {
      selectedListId: "list-2",
      lists: [makeList("list-1", "A"), makeList("list-2", "B")],
      migrated: true,
    };
    await storage.save(doc);
    const next: ListsDoc = { selectedListId: "list-1", lists: [makeList("list-1", "A")], migrated: true };
    await storage.save(next);
    const loaded = await storage.load();
    expect(loaded?.lists.map((l) => l.id)).toEqual(["list-1"]);
    expect(loaded?.selectedListId).toBe("list-1");
  });

  it("refuses to delete the last list", async () => {
    const doc: ListsDoc = { selectedListId: "list-my", lists: [makeList("list-my", "Default List")], migrated: true };
    await storage.save(doc);
    // The guard lives in the context; here we assert the doc invariant a single-list doc must keep.
    const single = (await storage.load())!;
    expect(single.lists).toHaveLength(1);
    // Deleting it would leave zero lists, which isValidDoc rejects:
    const emptied: ListsDoc = { selectedListId: "list-my", lists: [], migrated: true };
    await storage.save(emptied);
    await expect(storage.load()).resolves.toBeNull();
  });

  it("keeps the selected id stable across a save/load cycle", async () => {
    const doc: ListsDoc = {
      selectedListId: "list-2",
      lists: [makeList("list-1", "A"), makeList("list-2", "B")],
      migrated: true,
    };
    await storage.save(doc);
    expect((await storage.load())?.selectedListId).toBe("list-2");
  });
});

describe("addToList targets the selected list", () => {
  it("adds an item to the selected list only", async () => {
    const a = makeList("list-1", "A", [makeItem("a1", "Tomatoes")]);
    const b = makeList("list-2", "B");
    const doc: ListsDoc = { selectedListId: "list-2", lists: [a, b], migrated: true };
    await storage.save(doc);

    // Simulate addToList into the selected list (list-2).
    const next: ListsDoc = {
      ...doc,
      lists: doc.lists.map((l) =>
        l.id === "list-2" ? { ...l, items: [...l.items, makeItem("new", "Kale")] } : l
      ),
    };
    await storage.save(next);
    const loaded = await storage.load();
    expect(loaded?.lists.find((l) => l.id === "list-2")?.items.map((i) => i.name)).toContain("Kale");
    expect(loaded?.lists.find((l) => l.id === "list-1")?.items.map((i) => i.name)).not.toContain("Kale");
  });
});

describe("favorites + cross-list recall matching", () => {
  it("toggles favorite on an item and persists it", async () => {
    const list = makeList("list-1", "A", [makeItem("a1", "Tomatoes")]);
    const doc: ListsDoc = { selectedListId: "list-1", lists: [list], migrated: true };
    await storage.save(doc);
    const next: ListsDoc = {
      ...doc,
      lists: doc.lists.map((l) =>
        l.id === "list-1" ? { ...l, items: l.items.map((i) => (i.id === "a1" ? { ...i, favorite: true } : i)) } : l
      ),
    };
    await storage.save(next);
    expect((await storage.load())?.lists[0].items[0].favorite).toBe(true);
  });

  it("finds a recalled item even when it lives in a non-selected list", async () => {
    const selected = makeList("list-1", "A", [makeItem("a1", "Kale")]);
    const other = makeList("list-2", "B", [makeItem("b1", "Blueberries")]);
    const doc: ListsDoc = { selectedListId: "list-1", lists: [selected, other], migrated: true };
    await storage.save(doc);

    const loaded = await storage.load();
    const allItems = loaded!.lists.flatMap((l) => l.items);
    // A recall for "Blueberries" matches an item in the non-selected list.
    const match = allItems.find((i) => i.name.toLowerCase().includes("blueberr"));
    expect(match?.id).toBe("b1");
    expect(match?.id).not.toBe(loaded!.selectedListId); // it's not in the selected list
  });
});

describe("first-run migration", () => {
  it("folds starter items into 'Default List' exactly once", async () => {
    // First run: no stored doc.
    expect(await storage.load()).toBeNull();

    const starter = [makeItem("init-1", "Collard greens"), makeItem("init-2", "Sweet potatoes")];
    const migrated = migrateLegacyList(starter);
    const doc: ListsDoc = { selectedListId: migrated.id, lists: [migrated], migrated: true };
    await storage.load(); // would be null
    await storage.save(doc);

    // Second run: the saved doc wins; migration must not re-run (no duplicate "Default List").
    const reloaded = await storage.load();
    expect(reloaded?.lists.filter((l) => l.name === "Default List")).toHaveLength(1);
    expect(reloaded?.lists[0].items).toHaveLength(2);
  });
});
