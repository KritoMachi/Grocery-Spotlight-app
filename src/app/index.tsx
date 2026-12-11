import React, { useEffect, useState } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { hasFirebase } from "@/services/firebaseConfig";
import { colors, fonts } from "@/theme";

export default function WelcomeScreen() {
  const { status, continueAsGuest, signInWithGoogle, canGoogle } = useAuth();
  const [googleError, setGoogleError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") router.replace("/(tabs)");
  }, [status]);

  if (status === "loading" || status === "authenticated") {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}><Text style={styles.muted}>{hasFirebase ? "Loading…" : "Loading demo…"}</Text></View>
      </SafeAreaView>
    );
  }

  const enterAsGuest = async () => {
    await continueAsGuest();
    router.replace("/(tabs)");
  };

  const enterWithGoogle = async () => {
    setGoogleError(null);
    try {
      await signInWithGoogle();
      router.replace("/(tabs)");
    } catch (err) {
      setGoogleError(err instanceof Error ? err.message : "Google sign-in didn't work. Try again.");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>GROCERY SPOTLIGHT</Text>
        <Text style={styles.title}>Shining Light on Your Next Meal</Text>
        <Text style={styles.body}>
          Seasonal produce, price trends, swaps, and recall alerts in one simple grocery companion.
        </Text>
        <View style={styles.actions}>
          <Pressable accessibilityLabel="Log in" onPress={() => router.push("/auth/login")} style={styles.primary}>
            <Text style={styles.primaryText}>Log in</Text>
          </Pressable>
          <Pressable accessibilityLabel="Sign up" onPress={() => router.push("/auth/signup")} style={styles.secondary}>
            <Text style={styles.secondaryText}>{hasFirebase ? "Create account" : "Create demo account"}</Text>
          </Pressable>
          {canGoogle ? (
            <Pressable accessibilityLabel="Continue with Google" onPress={enterWithGoogle} style={styles.google}>
              <Text style={styles.googleText}>Continue with Google</Text>
            </Pressable>
          ) : null}
          {googleError ? <Text accessibilityRole="alert" style={styles.googleError}>{googleError}</Text> : null}
          <Pressable accessibilityLabel="Continue as guest" onPress={enterAsGuest} style={styles.guest}>
            <Text style={styles.guestText}>Continue as guest</Text>
          </Pressable>
        </View>
        <Text style={styles.demoNote}>{hasFirebase ? "Sign in to keep your lists on every device." : "Demo mode: accounts are stored only on this device until Firebase is connected."}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { flex: 1, justifyContent: "center", paddingHorizontal: 28 },
  eyebrow: { color: colors.green, fontSize: 13, fontWeight: "800", letterSpacing: 1.5, marginBottom: 16 },
  title: { color: colors.forest, fontFamily: fonts.display, fontSize: 42, fontWeight: "700", lineHeight: 48 },
  body: { color: colors.muted, fontSize: 17, lineHeight: 25, marginTop: 18, maxWidth: 360 },
  actions: { gap: 12, marginTop: 34 },
  primary: { alignItems: "center", backgroundColor: colors.forest, borderRadius: 99, paddingVertical: 15 },
  primaryText: { color: colors.paper, fontSize: 16, fontWeight: "800" },
  secondary: { alignItems: "center", backgroundColor: colors.mint, borderColor: colors.line, borderRadius: 99, borderWidth: 1, paddingVertical: 15 },
  secondaryText: { color: colors.forest, fontSize: 16, fontWeight: "800" },
  google: { alignItems: "center", backgroundColor: colors.paper, borderColor: colors.forest, borderRadius: 99, borderWidth: 1, paddingVertical: 15 },
  googleText: { color: colors.forest, fontSize: 16, fontWeight: "800" },
  googleError: { color: colors.tomato, fontSize: 14, lineHeight: 20, textAlign: "center" },
  guest: { alignItems: "center", paddingVertical: 12 },
  guestText: { color: colors.green, fontSize: 15, fontWeight: "700" },
  muted: { color: colors.muted, fontSize: 16 },
  demoNote: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 28, textAlign: "center" },
});
