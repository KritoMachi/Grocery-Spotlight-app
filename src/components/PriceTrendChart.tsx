import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Polyline, Text as SvgText } from "react-native-svg";
import type { PriceForecast } from "@/services/priceForecast";
import { colors } from "@/theme";

export function PriceTrendChart({ forecast }: { forecast: PriceForecast }) {
  if (forecast.projected.length === 0) {
    return <Text style={styles.empty}>Not enough historical data for a forecast yet.</Text>;
  }

  const points = [...forecast.actual, ...forecast.projected];
  const values = points.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 0.01);
  const width = 320;
  const height = 150;
  const left = 10;
  const right = 10;
  const top = 12;
  const bottom = 24;
  const xStep = (width - left - right) / Math.max(points.length - 1, 1);
  const point = (value: number, index: number) => {
    const x = left + index * xStep;
    const y = top + (1 - (value - min) / range) * (height - top - bottom);
    return `${x},${y}`;
  };
  const actualPoints = forecast.actual.map((item, index) => point(item.value, index)).join(" ");
  const projectedPoints = [
    point(forecast.actual.at(-1)!.value, forecast.actual.length - 1),
    ...forecast.projected.map((item, index) => point(item.value, forecast.actual.length + index)),
  ].join(" ");
  const directionLabel = forecast.direction === "rising" ? "Rising" : forecast.direction === "falling" ? "Falling" : "Steady";

  return (
    <View>
      <View style={styles.legend}>
        <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: colors.forest }]} /><Text style={styles.legendText}>Actual</Text></View>
        <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: colors.squash }]} /><Text style={styles.legendText}>3-month estimate · {directionLabel}</Text></View>
      </View>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Line x1={left} y1={height - bottom} x2={width - right} y2={height - bottom} stroke={colors.line} strokeWidth="1" />
        <Polyline points={actualPoints} fill="none" stroke={colors.forest} strokeWidth="3" />
        <Polyline points={projectedPoints} fill="none" stroke={colors.squash} strokeWidth="3" strokeDasharray="6,5" />
        <Circle cx={left + (forecast.actual.length - 1) * xStep} cy={point(forecast.actual.at(-1)!.value, forecast.actual.length - 1).split(",")[1]} r="4" fill={colors.forest} />
        <SvgText x={left} y={height - 6} fill={colors.muted} fontSize="10">{forecast.actual[0].label}</SvgText>
        <SvgText x={width - right} y={height - 6} fill={colors.muted} fontSize="10" textAnchor="end">{forecast.projected.at(-1)!.label}</SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 4 },
  legendItem: { alignItems: "center", flexDirection: "row", gap: 5 },
  dot: { borderRadius: 4, height: 8, width: 8 },
  legendText: { color: colors.muted, fontSize: 12 },
  empty: { color: colors.muted, fontSize: 14, lineHeight: 20 },
});
