import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { localAuth } from "@/services/localAuth";
import type { AuthService, AuthStatus, AuthUser } from "@/types/auth";

type AuthContextValue = {
  status: AuthStatus;
  user: AuthUser | null;
  isGuest: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  continueAsGuest: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  canGoogle: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children, service = localAuth }: { children: React.ReactNode; service?: AuthService }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let active = true;
    void service.loadSession().then((savedUser) => {
      if (!active) return;
      setUser(savedUser);
      setStatus(savedUser ? "authenticated" : "guest");
    });
    return () => {
      active = false;
    };
  }, [service]);

  const signIn = useCallback(async (email: string, password: string) => {
    const nextUser = await service.signIn(email, password);
    setUser(nextUser);
    setStatus("authenticated");
  }, [service]);

  const signUp = useCallback(async (email: string, password: string, displayName?: string) => {
    const nextUser = await service.signUp(email, password, displayName);
    setUser(nextUser);
    setStatus("authenticated");
  }, [service]);

  const signOut = useCallback(async () => {
    await service.signOut();
    setUser(null);
    setStatus("guest");
  }, [service]);

  const continueAsGuest = useCallback(async () => {
    await service.continueAsGuest();
    setUser(null);
    setStatus("guest");
  }, [service]);

  const signInWithGoogle = useCallback(async () => {
    if (!service.signInWithGoogle) throw new Error("Google sign-in isn't available.");
    const nextUser = await service.signInWithGoogle();
    setUser(nextUser);
    setStatus("authenticated");
  }, [service]);

  const canGoogle = Boolean(service.signInWithGoogle);

  const value = useMemo(
    () => ({ status, user, isGuest: status === "guest", signIn, signUp, signOut, continueAsGuest, signInWithGoogle, canGoogle }),
    [status, user, signIn, signUp, signOut, continueAsGuest, signInWithGoogle, canGoogle]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
