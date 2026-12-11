export type AuthUser = {
  id: string;
  email: string;
  displayName?: string;
};

export type AuthStatus = "loading" | "guest" | "authenticated";

export interface AuthService {
  loadSession(): Promise<AuthUser | null>;
  signIn(email: string, password: string): Promise<AuthUser>;
  signUp(email: string, password: string, displayName?: string): Promise<AuthUser>;
  signOut(): Promise<void>;
  continueAsGuest(): Promise<void>;
  signInWithGoogle?(): Promise<AuthUser>;
}
