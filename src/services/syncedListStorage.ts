import type { ListStorage, ListsDoc } from "@/services/listStorage";

const loadWaitMs = 5000;
const pushDelayMs = 1500;

function stampOf(listDoc: ListsDoc | null): number {
  return listDoc?.updatedAt ?? 0;
}

function keyOf(listDoc: ListsDoc): string {
  return JSON.stringify({
    selectedListId: listDoc.selectedListId,
    lists: listDoc.lists,
  });
}

function withTimeout<T>(work: Promise<T>, waitMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), waitMs);
    work.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export class SyncedListStorage implements ListStorage {
  private readonly local: ListStorage;
  private readonly cloud: ListStorage;
  private readonly delayMs: number;
  private pending: ListsDoc | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private lastKey = "";

  constructor(local: ListStorage, cloud: ListStorage, delayMs = pushDelayMs) {
    this.local = local;
    this.cloud = cloud;
    this.delayMs = delayMs;
  }

  async load(): Promise<ListsDoc | null> {
    const locDoc = await this.local.load();
    let remDoc: ListsDoc | null = null;
    try {
      remDoc = await withTimeout(this.cloud.load(), loadWaitMs);
    } catch {
      if (locDoc) this.lastKey = keyOf(locDoc);
      return locDoc;
    }
    if (locDoc && stampOf(locDoc) > stampOf(remDoc)) {
      this.lastKey = keyOf(locDoc);
      this.queue(locDoc);
      return locDoc;
    }
    if (remDoc) {
      this.lastKey = keyOf(remDoc);
      await this.local.save(remDoc);
      return remDoc;
    }
    if (locDoc) this.lastKey = keyOf(locDoc);
    return locDoc;
  }

  async save(listDoc: ListsDoc): Promise<void> {
    const nextKey = keyOf(listDoc);
    if (nextKey === this.lastKey) return;
    this.lastKey = nextKey;
    const stamped: ListsDoc = { ...listDoc, updatedAt: Date.now() };
    await this.local.save(stamped);
    this.queue(stamped);
  }

  async push(): Promise<void> {
    const outDoc = this.pending;
    this.timer = null;
    if (!outDoc) return;
    this.pending = null;
    try {
      await this.cloud.save(outDoc);
    } catch {
      this.pending = this.pending ?? outDoc;
    }
  }

  private queue(listDoc: ListsDoc): void {
    this.pending = listDoc;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      void this.push();
    }, this.delayMs);
  }
}
