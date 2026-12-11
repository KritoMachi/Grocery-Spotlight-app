import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { hasFirebase } from "@/services/firebaseConfig";
import { colors, fonts } from "@/theme";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const isSignup = mode === "signup";

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      if (isSignup) await signUp(email, password, displayName);
      else await signIn(email, password);
      router.replace("/(tabs)");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹ Back</Text></Pressable>
        <Text style={styles.eyebrow}>{hasFirebase ? "ACCOUNT" : "DEMO MODE"}</Text>
        <Text style={styles.title}>{isSignup ? "Create your account" : "Welcome back"}</Text>
        <Text style={styles.body}>{isSignup ? (hasFirebase ? "Create an account to keep your lists on every device." : "Make a local demo account to try the saved-list flow.") : (hasFirebase ? "Sign in to get your saved lists." : "Sign in to your local demo account.")}</Text>
        {isSignup ? <TextInput autoCapitalize="words" value={displayName} onChangeText={setDisplayName} placeholder="Name (optional)" placeholderTextColor={colors.muted} style={styles.input} /> : null}
        <TextInput autoCapitalize="none" autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={colors.muted} style={styles.input} />
        <TextInput secureTextEntry value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={colors.muted} style={styles.input} />
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <Pressable disabled={submitting} onPress={submit} style={({ pressed }) => [styles.primary, pressed && styles.pressed, submitting && styles.disabled]}>
          <Text style={styles.primaryText}>{submitting ? "Working…" : isSignup ? (hasFirebase ? "Create account" : "Create demo account") : "Log in"}</Text>
        </Pressable>
        <Pressable onPress={() => router.replace(isSignup ? "/auth/login" : "/auth/signup")} style={styles.switch}>
          <Text style={styles.switchText}>{isSignup ? "Already have an account? Log in" : "Need an account? Sign up"}</Text>
        </Pressable>
        <Text style={styles.note}>{hasFirebase ? "Use at least 6 characters for your password." : "This is local demo authentication. Do not use a real password."}</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, justifyContent: "center", padding: 28 },
  back: { alignSelf: "flex-start", marginBottom: 36 },
  backText: { color: colors.green, fontSize: 16, fontWeight: "700" },
  eyebrow: { color: colors.green, fontSize: 12, fontWeight: "800", letterSpacing: 1.5, marginBottom: 12 },
  title: { color: colors.forest, fontFamily: fonts.display, fontSize: 34, fontWeight: "700" },
  body: { color: colors.muted, fontSize: 16, lineHeight: 23, marginBottom: 24, marginTop: 10 },
  input: { backgroundColor: colors.mint, borderColor: colors.line, borderRadius: 12, borderWidth: 1, color: colors.ink, fontSize: 16, marginBottom: 12, paddingHorizontal: 15, paddingVertical: 13 },
  error: { color: colors.tomato, fontSize: 14, lineHeight: 20, marginBottom: 12 },
  primary: { alignItems: "center", backgroundColor: colors.forest, borderRadius: 99, marginTop: 8, paddingVertical: 15 },
  primaryText: { color: colors.paper, fontSize: 16, fontWeight: "800" },
  switch: { alignItems: "center", paddingVertical: 18 },
  switchText: { color: colors.green, fontSize: 15, fontWeight: "700" },
  note: { color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: "center" },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.55 },
});
