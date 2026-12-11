import React from "react";
import { StyleSheet, View } from "react-native";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AlertTabIcon, ListTabIcon, SeasonalTabIcon, TrendsTabIcon } from "@/components/Icons";
import { useAppState } from "@/context/AppStateContext";
import { colors } from "@/theme";

// Everything inside the tab bar above the bottom safe-area padding:
// 1px border + 6px top padding + 10px built-in item padding (5 top, 5 bottom)
// + 28px icon box (expo-router's fixed icon slot) + 16px label line = 61px.
// 66 leaves a little slack. The old value (54) left the label only ~9px, so it got cut off.
const TAB_BAR_CONTENT_HEIGHT = 66;

export default function TabLayout() {
  const { recalls } = useAppState();
  const insets = useSafeAreaInsets();
  const lift = Math.max(insets.bottom, 12);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: [styles.tabBar, { height: TAB_BAR_CONTENT_HEIGHT + lift, paddingBottom: lift }],
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "List",
          tabBarIcon: ({ color }) => (
            <ListTabIcon color={typeof color === "string" ? color : colors.forest} size={23} />
          ),
        }}
      />
      <Tabs.Screen
        name="seasonal"
        options={{
          title: "Seasonal",
          tabBarIcon: ({ color }) => (
            <SeasonalTabIcon color={typeof color === "string" ? color : colors.muted} size={23} />
          ),
        }}
      />
      <Tabs.Screen
        name="recalls"
        options={{
          title: "Recalls",
          tabBarIcon: ({ color }) => (
            <View style={styles.iconWrap}>
              <AlertTabIcon color={typeof color === "string" ? color : colors.muted} size={23} />
              {recalls.length > 0 ? <View style={styles.redDot} /> : null}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="trends"
        options={{
          title: "Trends",
          tabBarIcon: ({ color }) => (
            <TrendsTabIcon color={typeof color === "string" ? color : colors.muted} size={23} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.paper,
    borderTopColor: colors.line,
    borderTopWidth: 1,
    paddingTop: 6,
  },
  tabLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
  iconWrap: {
    position: "relative",
  },
  redDot: {
    position: "absolute",
    top: -1,
    right: -4,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.tomato,
  },
});
