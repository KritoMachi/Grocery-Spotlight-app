import React, { useEffect, useMemo, useRef, useState } from "react";
import { PanResponder, StyleSheet, View } from "react-native";
import Svg, { Circle, Line, Polygon, Polyline, Rect, Text as SvgText } from "react-native-svg";
import { nearestFilled, stepFilled } from "@/services/cpi";
import type { CpiSlot } from "@/services/cpi";
import { colors } from "@/theme";

type Props = {
  slots: CpiSlot[];
  selIdx: number;
  baseVal: number;
  onSel: (idx: number) => void;
  surface?: string;
};

type Run = {
  idxs: number[];
};

const W = 320;
const H = 184;
const PAD_L = 40;
const PAD_R = 12;
const PAD_T = 26;
const PAD_B = 26;
const BUB_W = 54;
const BUB_H = 16;

function pct(num: number): `${number}%` {
  return `${num}%`;
}

function niceTicks(lo: number, hi: number): number[] {
  const span = Math.max(hi - lo, 1);
  const raw = span / 3;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const frac = raw / pow;
  const mult = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 5 ? 5 : 10;
  const step = mult * pow;
  const start = Math.floor(lo / step) * step;
  const end = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let val = start; val <= end + step / 2; val += step) {
    ticks.push(Number(val.toFixed(6)));
  }
  return ticks;
}

function tickText(tick: number, step: number): string {
  if (tick === 0) return "0%";
  const digits = step < 1 ? 1 : 0;
  const sign = tick > 0 ? "+" : "";
  return `${sign}${tick.toFixed(digits)}%`;
}

function findRuns(slots: CpiSlot[]): Run[] {
  const runs: Run[] = [];
  let cur: Run | null = null;
  slots.forEach((slot, idx) => {
    if (slot.pt === null) {
      cur = null;
      return;
    }
    if (cur === null) {
      cur = { idxs: [] };
      runs.push(cur);
    }
    cur.idxs.push(idx);
  });
  return runs;
}

export function CpiChart({ slots, selIdx, baseVal, onSel, surface = colors.mint }: Props) {
  const [plotPx, setPlotPx] = useState(0);
  const startX = useRef(0);
  const live = useRef({ slots, selIdx, plotPx, onSel });

  useEffect(() => {
    live.current = { slots, selIdx, plotPx, onSel };
  });

  const pan = useMemo(() => {
    const choose = (xPos: number) => {
      const cur = live.current;
      if (cur.plotPx <= 0 || cur.slots.length === 0) return;
      const raw = Math.floor((xPos / cur.plotPx) * cur.slots.length);
      const idx = nearestFilled(cur.slots, raw);
      if (idx !== cur.selIdx) cur.onSel(idx);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => {
        startX.current = evt.nativeEvent.locationX;
        choose(startX.current);
      },
      onPanResponderMove: (_evt, gest) => {
        choose(startX.current + gest.dx);
      },
    });
  }, []);

  const safeBase = baseVal > 0 ? baseVal : 1;
  const relOf = (val: number) => (val / safeBase - 1) * 100;
  const rels = slots.flatMap((slot) => (slot.pt ? [relOf(slot.pt.value)] : []));
  if (rels.length === 0) return null;

  const ticks = niceTicks(Math.min(...rels), Math.max(...rels));
  const step = ticks.length > 1 ? ticks[1] - ticks[0] : 1;
  const lo = ticks[0];
  const hi = ticks[ticks.length - 1];
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;
  const slotW = plotW / slots.length;
  const baseY = PAD_T + plotH;

  const xAt = (idx: number) => PAD_L + (idx + 0.5) * slotW;
  const yAt = (rel: number) => PAD_T + (1 - (rel - lo) / (hi - lo)) * plotH;
  const ptAt = (idx: number) => {
    const slot = slots[idx];
    return slot.pt ? `${xAt(idx)},${yAt(relOf(slot.pt.value))}` : "";
  };

  const runs = findRuns(slots);
  const lastIdx = runs.length > 0 ? runs[runs.length - 1].idxs.slice(-1)[0] : -1;
  const selSlot = slots[selIdx];
  const midIdx = Math.floor(slots.length / 2);
  const bubX = Math.min(Math.max(xAt(selIdx) - BUB_W / 2, PAD_L), W - PAD_R - BUB_W);

  const dotAt = (idx: number, key: string, rad: number, ring: number) => {
    const slot = slots[idx];
    if (!slot || !slot.pt) return null;
    return (
      <Circle
        key={key}
        cx={xAt(idx)}
        cy={yAt(relOf(slot.pt.value))}
        r={rad}
        fill={colors.forest}
        stroke={surface}
        strokeWidth={ring}
      />
    );
  };

  return (
    <View style={styles.wrap}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        {ticks.map((tick) => (
          <React.Fragment key={tick}>
            <Line
              x1={PAD_L}
              y1={yAt(tick)}
              x2={W - PAD_R}
              y2={yAt(tick)}
              stroke={colors.line}
              strokeWidth={1}
            />
            <SvgText
              x={PAD_L - 6}
              y={yAt(tick) + 3.5}
              fill={colors.muted}
              fontSize="10"
              textAnchor="end"
            >
              {tickText(tick, step)}
            </SvgText>
          </React.Fragment>
        ))}

        {runs.map((run) => {
          const pts = run.idxs.map(ptAt).join(" ");
          const first = run.idxs[0];
          const last = run.idxs[run.idxs.length - 1];
          const area = `${xAt(first)},${baseY} ${pts} ${xAt(last)},${baseY}`;
          if (run.idxs.length < 2) return null;
          return (
            <React.Fragment key={`run-${first}`}>
              <Polygon points={area} fill={colors.forest} fillOpacity={0.1} />
              <Polyline
                points={pts}
                fill="none"
                stroke={colors.forest}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </React.Fragment>
          );
        })}

        {selSlot ? (
          <>
            <Line
              x1={xAt(selIdx)}
              y1={BUB_H + 2}
              x2={xAt(selIdx)}
              y2={baseY}
              stroke={colors.forest}
              strokeOpacity={0.45}
              strokeWidth={1}
            />
            <Rect x={bubX} y={2} width={BUB_W} height={BUB_H} rx={8} fill={colors.forest} />
            <SvgText
              x={bubX + BUB_W / 2}
              y={13.5}
              fill={colors.paper}
              fontSize="10"
              fontWeight="600"
              textAnchor="middle"
            >
              {selSlot.label}
            </SvgText>
          </>
        ) : null}

        {runs
          .filter((run) => run.idxs.length === 1)
          .map((run) => dotAt(run.idxs[0], `solo-${run.idxs[0]}`, 4, 2))}
        {dotAt(lastIdx, "last", 4, 2)}
        {dotAt(selIdx, "sel", 7, 3)}

        <SvgText x={PAD_L} y={H - 7} fill={colors.muted} fontSize="10" textAnchor="start">
          {slots[0].label}
        </SvgText>
        <SvgText x={xAt(midIdx)} y={H - 7} fill={colors.muted} fontSize="10" textAnchor="middle">
          {slots[midIdx].label}
        </SvgText>
        <SvgText x={W - PAD_R} y={H - 7} fill={colors.muted} fontSize="10" textAnchor="end">
          {slots[slots.length - 1].label}
        </SvgText>
      </Svg>

      <View
        {...pan.panHandlers}
        onLayout={(evt) => setPlotPx(evt.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Month to compare with"
        accessibilityValue={{ text: selSlot ? selSlot.label : "" }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(evt) => {
          const dir = evt.nativeEvent.actionName === "increment" ? 1 : -1;
          onSel(stepFilled(slots, selIdx, dir));
        }}
        style={[styles.hits, { left: pct((PAD_L / W) * 100), right: pct((PAD_R / W) * 100) }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    aspectRatio: W / H,
  },
  hits: {
    position: "absolute",
    top: 0,
    bottom: 0,
  },
});
