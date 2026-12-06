// In-memory stand-in for AsyncStorage so tests never touch the native module.
// Wired up via moduleNameMapper in jest.config.js.
const store = new Map<string, string>();

const mockAsyncStorage = {
  getItem: (key: string) => Promise.resolve(store.get(key) ?? null),
  setItem: (key: string, value: string) => {
    store.set(key, value);
    return Promise.resolve(null);
  },
  removeItem: (key: string) => {
    store.delete(key);
    return Promise.resolve(null);
  },
};

export function clearMockStorage() {
  store.clear();
}

export function setMockStorageItem(key: string, value: string) {
  store.set(key, value);
}

export default mockAsyncStorage;
