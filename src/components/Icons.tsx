import React from "react";
import Svg, { Circle, Ellipse, Path } from "react-native-svg";
import { colors } from "@/theme";
import type { ProduceIcon } from "@/types";

type IconProps = {
  color?: string;
  size?: number;
};

export function ListTabIcon({ color = colors.forest, size = 23 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SeasonalTabIcon({ color = colors.forest, size = 23 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 3c-9 0-15 4-15 11 0 1.5.3 2.8.9 4L3 21l1.5 1.3 2.7-3C8.5 20.4 10 21 12 21c6 0 9-6 8-18z"
        fill={color}
      />
      <Path
        d="M8 17c1-4 4-7 8-9-3 3-5 6-6.2 10-.7-.2-1.3-.5-1.8-1z"
        fill={colors.paper}
      />
    </Svg>
  );
}

export function SwapIcon({ color = colors.green, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function AlertTabIcon({ color = colors.muted, size = 23 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3 2 20h20zM12 10v4M12 17.5v.1"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function TrendsTabIcon({ color = colors.muted, size = 23 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 17l6-6 4 4 8-8M15 7h6v6"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function RootIcon({ color = colors.green, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Ellipse cx={12} cy={12} rx={9} ry={6} stroke={color} strokeWidth={2} />
      <Path d="M9 11h.1M14 13h.1" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function LeafIcon({ color = colors.green, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 4C10 4 5 8 5 14c0 3 2 6 6 6 7 0 10-7 9-16zM5 21c2-6 5-9 10-11"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function FruitIcon({ color = colors.green, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={14} r={7} stroke={color} strokeWidth={2} />
      <Path d="M12 7c0-2 1-3 3-4" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function ProduceIconView({ name, color = colors.green }: { name: ProduceIcon; color?: string }) {
  switch (name) {
    case "leaf":
      return <LeafIcon color={color} />;
    case "fruit":
      return <FruitIcon color={color} />;
    case "swap":
      return <SwapIcon color={color} />;
    default:
      return <RootIcon color={color} />;
  }
}

export function BackIcon({ color = colors.forest, size = 18 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 6l-6 6 6 6"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronRightIcon({ color = colors.forest, size = 16 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 6l6 6-6 6"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CheckIcon({ color = colors.paper, size = 14 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 13l4 4L19 7"
        stroke={color}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PlusIcon({ color = colors.paper, size = 18 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 5v14M5 12h14"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CloseIcon({ color = colors.muted, size = 15 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 6L6 18M6 6l12 12"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function StarIcon({ color = colors.muted, size = 18, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"
        fill={filled ? color : "none"}
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
