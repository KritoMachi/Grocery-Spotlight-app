import { Platform } from "react-native";
import * as fbAuth from "firebase/auth";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
} from "firebase/auth";
import type { Auth, AuthProvider, User, UserCredential } from "firebase/auth";
import { friendlyAuthError } from "@/services/authErrors";
import { getFirebase } from "@/services/firebase";
import type { AuthService, AuthUser } from "@/types/auth";

type PopupFn = (auth: Auth, provider: AuthProvider) => Promise<UserCredential>;

const popupFn = (fbAuth as unknown as { signInWithPopup?: PopupFn }).signInWithPopup;

function toUser(fbUser: User): AuthUser {
  return {
    id: fbUser.uid,
    email: fbUser.email ?? "",
    displayName: fbUser.displayName ?? undefined,
  };
}

export class FirebaseAuthService implements AuthService {
  async loadSession(): Promise<AuthUser | null> {
    try {
      const { auth } = getFirebase();
      await auth.authStateReady();
      return auth.currentUser ? toUser(auth.currentUser) : null;
    } catch {
      return null;
    }
  }

  async signIn(email: string, password: string): Promise<AuthUser> {
    try {
      const { auth } = getFirebase();
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      return toUser(cred.user);
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  }

  async signUp(email: string, password: string, displayName?: string): Promise<AuthUser> {
    try {
      const { auth } = getFirebase();
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const name = displayName?.trim();
      if (name) {
        try {
          await updateProfile(cred.user, { displayName: name });
        } catch {
          return toUser(cred.user);
        }
      }
      return toUser(cred.user);
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  }

  async signInWithGoogle(): Promise<AuthUser> {
    if (Platform.OS !== "web" || !popupFn) {
      throw new Error("Google sign-in on phones needs a development build. Use email for now.");
    }
    try {
      const { auth } = getFirebase();
      const cred = await popupFn(auth, new GoogleAuthProvider());
      return toUser(cred.user);
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  }

  async signOut(): Promise<void> {
    const { auth } = getFirebase();
    await fbSignOut(auth);
  }

  async continueAsGuest(): Promise<void> {
    const { auth } = getFirebase();
    if (auth.currentUser) await fbSignOut(auth);
  }
}

export const firebaseAuth = new FirebaseAuthService();
