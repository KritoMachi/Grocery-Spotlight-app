import React, { useEffect, useRef } from "react";
import { Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppStateProvider } from "@/context/AppStateContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { authService } from "@/services/auth";
import { colors } from "@/theme";

function PhoneFrame({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === "web" && width > 500;

  if (!isDesktopWeb) {
    return <View style={styles.full}>{children}</View>;
  }

  return (
    <View style={styles.stage}>
      <View style={styles.phone}>{children}</View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider service={authService}>
        <AppStateProvider>
          <StatusBar style="dark" />
          <PhoneFrame>
            <RootNavigator />
          </PhoneFrame>
        </AppStateProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const { status } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  const wasAuthenticated = useRef(false);

  useEffect(() => {
    if (status === "loading") return;

    if (status === "authenticated") {
      wasAuthenticated.current = true;
      return;
    }

    if (wasAuthenticated.current) {
      wasAuthenticated.current = false;
      router.replace("/welcome");
    }
  }, [router, status, segments]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.paper },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="welcome" />
      <Stack.Screen name="auth/login" />
      <Stack.Screen name="auth/signup" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="swap/[item]" />
      <Stack.Screen name="recall/[id]" />
      <Stack.Screen name="seasonal/[item]" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  full: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  stage: {
    flex: 1,
    backgroundColor: colors.stage,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  phone: {
    width: "100%",
    maxWidth: 420,
    height: "100%",
    maxHeight: 840,
    backgroundColor: colors.paper,
    borderRadius: 28,
    overflow: "hidden",
    boxShadow: "0px 12px 40px rgba(0,0,0,0.4)",
  },
});
