import React from "react";
import { StyleSheet, View } from "react-native";
import { Tabs } from "expo-router";
import { AlertTabIcon, ListTabIcon, SeasonalTabIcon } from "@/components/Icons";
import { useAppState } from "@/context/AppStateContext";
import { colors } from "@/theme";

export default function TabLayout() {
  const { recalls } = useAppState();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: styles.tabBar,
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
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.paper,
    borderTopColor: colors.line,
    borderTopWidth: 1,
    height: 62,
    paddingBottom: 8,
    paddingTop: 6,
  },
  tabLabel: {
    fontSize: 12,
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
