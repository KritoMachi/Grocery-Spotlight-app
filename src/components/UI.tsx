import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BackIcon, ProduceIconView } from "@/components/Icons";
import { colors, fonts } from "@/theme";
import type { ProduceIcon } from "@/types";

export function ScreenHeader({
  title,
  chip,
  onChipPress,
  onBack,
  right,
}: {
  title: string;
  chip?: string;
  onChipPress?: () => void;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          accessibilityLabel="Back"
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <BackIcon />
        </Pressable>
      ) : null}
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      {chip && onChipPress ? (
        <Pressable
          onPress={onChipPress}
          accessibilityRole="button"
          accessibilityLabel={`Change state, ${chip}`}
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
        >
          <Text style={styles.chipText}>{`${chip} ▾`}</Text>
        </Pressable>
      ) : chip ? (
        <View style={styles.chip}>
          <Text style={styles.chipText}>{chip}</Text>
        </View>
      ) : null}
      {right}
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export function StatusPill({
  label,
  variant = "peak",
}: {
  label: string;
  variant?: "peak" | "alert" | "warn" | "squash" | "off";
}) {
  const palette = {
    peak: { bg: colors.peakBg, fg: colors.peakText },
    alert: { bg: colors.tomato, fg: colors.paper },
    warn: { bg: colors.warnBg, fg: colors.warnText },
    squash: { bg: colors.squash, fg: colors.ink },
    off: { bg: colors.offBg, fg: colors.muted },
  }[variant];

  return (
    <View style={[styles.statusPill, { backgroundColor: palette.bg }]}>
      <Text style={[styles.statusText, { color: palette.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function PillButton({
  label,
  onPress,
  variant = "primary",
  small = false,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "light" | "done";
  small?: boolean;
}) {
  const bg =
    variant === "light" ? colors.paper : variant === "done" ? colors.green : colors.forest;
  const fg = variant === "light" ? colors.forest : colors.paper;
  const border = variant === "light" ? { borderWidth: 1, borderColor: colors.forest } : null;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pillBtn,
        small ? styles.pillSmall : styles.pillFull,
        { backgroundColor: bg },
        border,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.pillText, small && styles.pillTextSmall, { color: fg }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ProduceRow({
  icon,
  title,
  subtitle,
  right,
  onPress,
  divider = false,
}: {
  icon: ProduceIcon;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  divider?: boolean;
}) {
  const content = (
    <View style={[styles.row, divider && styles.rowDivider]}>
      <View style={styles.dot}>
        <ProduceIconView name={icon} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSub}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      {content}
    </Pressable>
  );
}

export function ToastBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <Pressable onPress={onDismiss} style={styles.toast}>
      <Text style={styles.toastText}>{message}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
    backgroundColor: colors.paper,
  },
  headerTitle: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 26,
    fontWeight: "700",
    color: colors.forest,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.mint,
    alignItems: "center",
    justifyContent: "center",
  },
  chip: {
    backgroundColor: colors.mint,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.forest,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    fontWeight: "700",
    color: colors.forest,
    marginTop: 6,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  pillBtn: {
    borderRadius: 99,
    alignItems: "center",
    justifyContent: "center",
  },
  pillFull: {
    width: "100%",
    paddingVertical: 13,
    paddingHorizontal: 18,
  },
  pillSmall: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  pillText: {
    fontSize: 16,
    fontWeight: "700",
  },
  pillTextSmall: {
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  dot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.ink,
  },
  rowSub: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 1,
  },
  toast: {
    backgroundColor: colors.green,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  toastText: {
    color: colors.paper,
    fontSize: 15,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.78,
  },
});
