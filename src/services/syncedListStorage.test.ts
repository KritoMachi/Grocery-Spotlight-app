import type { ListStorage, ListsDoc } from "@/services/listStorage";
import { SyncedListStorage } from "@/services/syncedListStorage";

type MemStore = {
  store: ListStorage;
  state: { doc: ListsDoc | null; saves: number };
};

function memStore(startDoc: ListsDoc | null, offline = false): MemStore {
  const state = { doc: startDoc, saves: 0 };
  const store: ListStorage = {
    async load() {
      if (offline) throw new Error("offline");
      return state.doc;
    },
    async save(listDoc) {
      if (offline) throw new Error("offline");
      state.doc = listDoc;
      state.saves += 1;
    },
  };
  return { store, state };
}

function makeDoc(label: string, updatedAt?: number): ListsDoc {
  return {
    selectedListId: "a",
    migrated: true,
    updatedAt,
    lists: [{ id: "a", name: label, items: [] }],
  };
}

function pause(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe("SyncedListStorage", () => {
  it("takes the newer cloud copy and caches it on the device", async () => {
    const local = memStore(makeDoc("old", 100));
    const cloud = memStore(makeDoc("new", 200));
    const synced = new SyncedListStorage(local.store, cloud.store, 5);
    const loaded = await synced.load();
    expect(loaded?.lists[0].name).toBe("new");
    expect(local.state.doc?.lists[0].name).toBe("new");
  });

  it("falls back to the device copy when the cloud can't be reached", async () => {
    const local = memStore(makeDoc("mine", 100));
    const cloud = memStore(null, true);
    const synced = new SyncedListStorage(local.store, cloud.store, 5);
    const loaded = await synced.load();
    expect(loaded?.lists[0].name).toBe("mine");
  });

  it("sends only the latest of several quick changes to the cloud", async () => {
    const local = memStore(null);
    const cloud = memStore(null);
    const synced = new SyncedListStorage(local.store, cloud.store, 10);
    await synced.save(makeDoc("one"));
    await synced.save(makeDoc("two"));
    await synced.save(makeDoc("three"));
    await pause(60);
    expect(cloud.state.saves).toBe(1);
    expect(cloud.state.doc?.lists[0].name).toBe("three");
  });
});
