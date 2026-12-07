import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AuthService, AuthUser } from "@/types/auth";

const STORAGE_KEY = "local-demo-auth-v1";

type StoredAuth = {
  account?: AuthUser;
  user?: AuthUser;
  guest?: boolean;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function validateCredentials(email: string, password: string): { email: string; password: string } {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !normalizedEmail.includes("@")) {
    throw new Error("Enter a valid email address.");
  }
  if (!password.trim()) {
    throw new Error("Enter a password.");
  }
  return { email: normalizedEmail, password };
}

function userIdFor(email: string): string {
  return `local-${encodeURIComponent(email)}`;
}

async function readStoredAuth(): Promise<StoredAuth | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object") return null;
    const value = parsed as StoredAuth;
    const account = value.account ?? value.user;
    if (account && typeof account.id === "string" && typeof account.email === "string") {
      return { account, user: value.user };
    }
    return value.guest ? { guest: true } : null;
  } catch {
    return null;
  }
}

async function writeStoredAuth(value: StoredAuth): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Demo auth remains usable for this session if device storage fails.
  }
}

/**
 * Local-only demo auth. It intentionally does not persist or validate passwords.
 * Replace this adapter with Firebase Auth once the real account system is ready.
 */
export class LocalAuthService implements AuthService {
  async loadSession(): Promise<AuthUser | null> {
    return (await readStoredAuth())?.user ?? null;
  }

  async signIn(email: string, password: string): Promise<AuthUser> {
    const credentials = validateCredentials(email, password);
    const stored = await readStoredAuth();
    const account = stored?.account ?? stored?.user;
    if (!account || account.email !== credentials.email) {
      throw new Error("No demo account found for that email. Sign up first.");
    }
    await writeStoredAuth({ account, user: account });
    return account;
  }

  async signUp(email: string, password: string, displayName?: string): Promise<AuthUser> {
    const credentials = validateCredentials(email, password);
    const stored = await readStoredAuth();
    if (stored?.account?.email === credentials.email || stored?.user?.email === credentials.email) {
      throw new Error("A demo account already exists for that email.");
    }
    const user: AuthUser = {
      id: userIdFor(credentials.email),
      email: credentials.email,
      displayName: displayName?.trim() || undefined,
    };
    await writeStoredAuth({ account: user, user });
    return user;
  }

  async signOut(): Promise<void> {
    const stored = await readStoredAuth();
    await writeStoredAuth({ account: stored?.account ?? stored?.user, guest: true });
  }

  async continueAsGuest(): Promise<void> {
    const stored = await readStoredAuth();
    await writeStoredAuth({ account: stored?.account ?? stored?.user, guest: true });
  }
}

export const localAuth = new LocalAuthService();
