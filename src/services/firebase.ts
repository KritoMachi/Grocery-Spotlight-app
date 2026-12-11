import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { getApp, getApps, initializeApp } from "firebase/app";
import type { FirebaseApp } from "firebase/app";
import { getAuth, getReactNativePersistence, initializeAuth } from "firebase/auth";
import type { Auth } from "firebase/auth";
import { getFirestore, initializeFirestore } from "firebase/firestore";
import type { Firestore } from "firebase/firestore";
import { fbCfg, hasFirebase } from "@/services/firebaseConfig";

type FirebaseBundle = {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
};

let bundle: FirebaseBundle | null = null;

function makeAuth(app: FirebaseApp): Auth {
  if (Platform.OS === "web") return getAuth(app);
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    return getAuth(app);
  }
}

function makeDb(app: FirebaseApp): Firestore {
  try {
    return initializeFirestore(app, { ignoreUndefinedProperties: true });
  } catch {
    return getFirestore(app);
  }
}

export function getFirebase(): FirebaseBundle {
  if (bundle) return bundle;
  if (!hasFirebase) throw new Error("Firebase is not configured.");
  const app = getApps().length > 0 ? getApp() : initializeApp(fbCfg);
  bundle = {
    app,
    auth: makeAuth(app),
    db: makeDb(app),
  };
  return bundle;
}
