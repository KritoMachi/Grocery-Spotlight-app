import { Platform } from "react-native";

export const colors = {
  forest: "#1f4d3a",
  green: "#2f7d57",
  mint: "#eaf2ec",
  line: "#d3e2d8",
  squash: "#f0b04a",
  tomato: "#c8374a",
  tomatoTint: "#fbe9ec",
  ink: "#1b2a22",
  muted: "#5b6b62",
  paper: "#ffffff",
  stage: "#14382a",
  peakBg: "#d6ebdc",
  peakText: "#1e5a3e",
  offBg: "#e6e9e7",
  pickBody: "#e3efe7",
  warnBg: "#fef3c7",
  warnText: "#92400e",
} as const;

export const fonts = {
  display: Platform.select({
    ios: "Georgia",
    android: "serif",
    default: 'Cambria, "Noto Serif", Georgia, serif',
  }),
};
