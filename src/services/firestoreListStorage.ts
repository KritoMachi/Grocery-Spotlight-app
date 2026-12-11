import { doc, getDoc, setDoc } from "firebase/firestore";
import { getFirebase } from "@/services/firebase";
import { isValidDoc } from "@/services/listStorage";
import type { ListStorage, ListsDoc } from "@/services/listStorage";

export class FirestoreListStorage implements ListStorage {
  private readonly uid: string;

  constructor(uid: string) {
    this.uid = uid;
  }

  async load(): Promise<ListsDoc | null> {
    const { db } = getFirebase();
    const snap = await getDoc(doc(db, "users", this.uid));
    if (!snap.exists()) return null;
    const data: unknown = snap.data();
    return isValidDoc(data) ? data : null;
  }

  async save(listDoc: ListsDoc): Promise<void> {
    const { db } = getFirebase();
    await setDoc(doc(db, "users", this.uid), listDoc);
  }
}
