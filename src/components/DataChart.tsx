import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { HudPanel, SceneHeader, StageViewport } from "./HudFrame";
import {
  AccentColor,
  DataChartDatum,
  DataChartProps,
  HUD_COLORS,
  HUD_FONTS,
  ScatterPoint,
  getAccentPalette,
} from "./hudTheme";

const SVG_W = 1720;
const SVG_H = 470;

const parseHex = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
};

const mixRgb = (
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] => {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
};

const rgbString = ([r, g, b]: [number, number, number]): string =>
  `rgb(${r}, ${g}, ${b})`;

const relativeLuminance = ([r, g, b]: [number, number, number]): number =>
  (0.299 * r + 0.587 * g + 0.114 * b) / 255;

const getHeatmapRgb = (
  norm: number,
  scale: "cyan-pink" | "cyan" | "diverging",
): [number, number, number] => {
  const t = Math.max(0, Math.min(1, norm));
  const darkNavy = parseHex("#0E203D");
  const cyan = parseHex("#00F0FF");
  const pink = parseHex("#FF2E93");
  const midCyan = parseHex("#00B8D9");

  if (scale === "cyan") {
    return mixRgb(parseHex("#091830"), cyan, t);
  }
  if (scale === "cyan-pink") {
    return t < 0.5
      ? mixRgb(darkNavy, midCyan, t * 2)
      : mixRgb(midCyan, pink, (t - 0.5) * 2);
  }
  // diverging: 0 -> pink, 0.5 -> deep navy, 1 -> cyan
  return t < 0.5
    ? mixRgb(pink, darkNavy, t * 2)
    : mixRgb(darkNavy, cyan, (t - 0.5) * 2);
};

const formatTick = (val: number, maxDecimals = 2): string => {
  const clean = Math.abs(val) < 1e-9 ? 0 : val;
  const rounded = Number(clean.toFixed(maxDecimals));
  const parts = rounded.toString().split(".");
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return parts.length > 1 ? `${intPart}.${parts[1]}` : intPart;
};

const generateNiceScale = (
  rawMin: number,
  rawMax: number,
  targetTicks = 5,
): { min: number; max: number; ticks: number[] } => {
  if (rawMax <= rawMin) {
    return { min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] };
  }
  const rawSpan = rawMax - rawMin;
  const roughStep = rawSpan / Math.max(2, targetTicks - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const norm = roughStep / mag;
  let niceNorm = 10;
  if (norm <= 1) {
    niceNorm = 1;
  } else if (norm <= 2) {
    niceNorm = 2;
  } else if (norm <= 2.5 && rawSpan < 15) {
    niceNorm = 2.5;
  } else if (norm <= 5) {
    niceNorm = 5;
  }
  const step = niceNorm * mag;
  const min = Math.floor(rawMin / step + 1e-9) * step;
  const max = Math.ceil(rawMax / step - 1e-9) * step;
  const ticks: number[] = [];
  const count = Math.min(12, Math.max(1, Math.round((max - min) / step)));
  for (let i = 0; i <= count; i++) {
    ticks.push(Number((min + i * step).toFixed(6)));
  }
  return { min, max, ticks };
};

const BarChartView: React.FC<{
  data: DataChartDatum[];
  accent: AccentColor;
  unit?: string;
  xLabel?: string;
  yLabel?: string;
}> = ({ data, accent, unit = "", xLabel, yLabel }) => {
  const frame = useCurrentFrame();
  const margin = { top: 44, right: 48, bottom: xLabel ? 84 : 58, left: 118 };
  const plotW = SVG_W - margin.left - margin.right;
  const plotH = SVG_H - margin.top - margin.bottom;

  const rawMax = Math.max(1, ...data.map((d) => d.maxValue ?? d.value));
  const yScale = generateNiceScale(0, rawMax * 1.08, 5);
  const maxVal = yScale.max;
  const count = Math.max(1, data.length);
  const slotW = plotW / count;
  const barW = Math.min(110, slotW * 0.56);

  return (
    <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{ width: "100%", height: "100%" }}>
      {yScale.ticks.map((tickVal, i) => {
        const ratio = maxVal > 0 ? tickVal / maxVal : 0;
        const y = margin.top + plotH * (1 - ratio);
        return (
          <g key={i}>
            <line
              x1={margin.left}
              y1={y}
              x2={margin.left + plotW}
              y2={y}
              stroke="rgba(0, 240, 255, 0.14)"
              strokeDasharray={i === 0 ? undefined : "6 6"}
              strokeWidth={i === 0 ? 1.5 : 1}
            />
            <text
              x={margin.left - 14}
              y={y + 6}
              textAnchor="end"
              fill={HUD_COLORS.textMuted}
              fontFamily={HUD_FONTS.mono}
              fontSize={16}
            >
              {formatTick(tickVal)}
              {unit}
            </text>
          </g>
        );
      })}

      {yLabel ? (
        <text
          x={24}
          y={margin.top + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 24 ${margin.top + plotH / 2})`}
          fill={HUD_COLORS.textSecondary}
          fontFamily={HUD_FONTS.sans}
          fontSize={18}
          fontWeight={600}
        >
          {yLabel}
        </text>
      ) : null}

      {data.map((item, idx) => {
        const palette = getAccentPalette(item.accent ?? accent);
        const reveal = interpolate(frame, [10 + idx * 5, 28 + idx * 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        const targetH = (Math.max(0, item.value) / maxVal) * plotH;
        const h = targetH * reveal;
        const x = margin.left + idx * slotW + (slotW - barW) / 2;
        const y = margin.top + plotH - h;

        return (
          <g key={idx}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={Math.max(0, h)}
              rx={6}
              fill={palette.main}
              fillOpacity={0.28}
              stroke={palette.main}
              strokeWidth={2}
            />
            <rect
              x={x}
              y={y}
              width={barW}
              height={Math.min(6, Math.max(0, h))}
              rx={3}
              fill={palette.main}
            />
            <text
              x={x + barW / 2}
              y={y - 12}
              textAnchor="middle"
              fill={HUD_COLORS.textPrimary}
              fontFamily={HUD_FONTS.mono}
              fontSize={20}
              fontWeight={700}
              opacity={reveal}
            >
              {formatTick(item.value)}
              {unit}
            </text>
            <text
              x={x + barW / 2}
              y={margin.top + plotH + 30}
              textAnchor="middle"
              fill={HUD_COLORS.textSecondary}
              fontFamily={HUD_FONTS.sans}
              fontSize={19}
              fontWeight={600}
            >
              {item.label}
            </text>
          </g>
        );
      })}

      {xLabel ? (
        <text
          x={margin.left + plotW / 2}
          y={SVG_H - 12}
          textAnchor="middle"
          fill={HUD_COLORS.textMuted}
          fontFamily={HUD_FONTS.sans}
          fontSize={18}
          fontWeight={600}
        >
          {xLabel}
        </text>
      ) : null}
    </svg>
  );
};

const LineChartView: React.FC<{
  data: DataChartDatum[];
  accent: AccentColor;
  unit?: string;
  xLabel?: string;
  yLabel?: string;
}> = ({ data, accent, unit = "", xLabel, yLabel }) => {
  const frame = useCurrentFrame();
  const palette = getAccentPalette(accent);
  const margin = { top: 44, right: 64, bottom: xLabel ? 84 : 58, left: 96 };
  const plotW = SVG_W - margin.left - margin.right;
  const plotH = SVG_H - margin.top - margin.bottom;

  const vals = data.map((d) => d.value);
  const minVal = Math.min(0, ...vals);
  const maxVal = Math.max(1, ...vals) * 1.12;
  const span = Math.max(1e-6, maxVal - minVal);

  const coords = data.map((d, idx) => {
    const x =
      data.length <= 1
        ? margin.left + plotW / 2
        : margin.left + (idx / (data.length - 1)) * plotW;
    const y = margin.top + plotH - ((d.value - minVal) / span) * plotH;
    return { x, y, item: d };
  });

  const linePath = coords
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(margin.top + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(margin.top + plotH).toFixed(1)} Z`
      : "";

  const drawProgress = interpolate(frame, [8, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const pathLen = 3200;

  return (
    <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{ width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="hudLineAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.main} stopOpacity="0.32" />
          <stop offset="100%" stopColor={palette.main} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
        const y = margin.top + plotH * (1 - ratio);
        const tickVal = minVal + span * ratio;
        return (
          <g key={i}>
            <line
              x1={margin.left}
              y1={y}
              x2={margin.left + plotW}
              y2={y}
              stroke="rgba(0, 240, 255, 0.14)"
              strokeDasharray={i === 0 ? undefined : "6 6"}
              strokeWidth={1}
            />
            <text
              x={margin.left - 14}
              y={y + 6}
              textAnchor="end"
              fill={HUD_COLORS.textMuted}
              fontFamily={HUD_FONTS.mono}
              fontSize={16}
            >
              {formatTick(tickVal)}
              {unit}
            </text>
          </g>
        );
      })}

      {yLabel ? (
        <text
          x={24}
          y={margin.top + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 24 ${margin.top + plotH / 2})`}
          fill={HUD_COLORS.textSecondary}
          fontFamily={HUD_FONTS.sans}
          fontSize={18}
          fontWeight={600}
        >
          {yLabel}
        </text>
      ) : null}

      {areaPath ? (
        <path d={areaPath} fill="url(#hudLineAreaGrad)" opacity={drawProgress} />
      ) : null}

      {linePath ? (
        <path
          d={linePath}
          fill="none"
          stroke={palette.main}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLen}
          strokeDashoffset={pathLen * (1 - drawProgress)}
        />
      ) : null}

      {coords.map((p, idx) => {
        const ptReveal = interpolate(frame, [14 + idx * 5, 26 + idx * 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        return (
          <g key={idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r={12 * ptReveal}
              fill={palette.main}
              fillOpacity={0.22}
            />
            <circle
              cx={p.x}
              cy={p.y}
              r={6 * ptReveal}
              fill={HUD_COLORS.bgBase}
              stroke={palette.main}
              strokeWidth={3}
            />
            <text
              x={p.x}
              y={p.y - 16}
              textAnchor="middle"
              fill={HUD_COLORS.textPrimary}
              fontFamily={HUD_FONTS.mono}
              fontSize={18}
              fontWeight={700}
              opacity={ptReveal}
            >
              {formatTick(p.item.value)}
              {unit}
            </text>
            <text
              x={p.x}
              y={margin.top + plotH + 30}
              textAnchor="middle"
              fill={HUD_COLORS.textSecondary}
              fontFamily={HUD_FONTS.sans}
              fontSize={18}
              fontWeight={600}
            >
              {p.item.label}
            </text>
          </g>
        );
      })}

      {xLabel ? (
        <text
          x={margin.left + plotW / 2}
          y={SVG_H - 12}
          textAnchor="middle"
          fill={HUD_COLORS.textMuted}
          fontFamily={HUD_FONTS.sans}
          fontSize={18}
          fontWeight={600}
        >
          {xLabel}
        </text>
      ) : null}
    </svg>
  );
};

const ProgressChartView: React.FC<{
  data: DataChartDatum[];
  accent: AccentColor;
  unit?: string;
}> = ({ data, accent, unit = "%" }) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 22,
        height: "100%",
        padding: "10px 24px",
        boxSizing: "border-box",
      }}
    >
      {data.map((item, idx) => {
        const palette = getAccentPalette(item.accent ?? accent);
        const reveal = interpolate(frame, [8 + idx * 6, 30 + idx * 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        const maxVal = item.maxValue ?? 100;
        const pct = Math.max(0, Math.min(100, (item.value / maxVal) * 100));

        return (
          <div
            key={idx}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              opacity: reveal,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 16,
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                <span
                  style={{
                    fontFamily: HUD_FONTS.sans,
                    fontSize: 22,
                    fontWeight: 700,
                    color: HUD_COLORS.textPrimary,
                    lineHeight: 1.35,
                  }}
                >
                  {item.label}
                </span>
                {item.note ? (
                  <span
                    style={{
                      fontFamily: HUD_FONTS.sans,
                      fontSize: 17,
                      color: HUD_COLORS.textMuted,
                    }}
                  >
                    {item.note}
                  </span>
                ) : null}
              </div>
              <span
                style={{
                  fontFamily: HUD_FONTS.mono,
                  fontSize: 24,
                  fontWeight: 800,
                  color: palette.main,
                }}
              >
                {formatTick(item.value * reveal)}
                {unit}
              </span>
            </div>
            <div
              style={{
                height: 18,
                width: "100%",
                borderRadius: 9,
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(0, 240, 255, 0.18)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${(pct * reveal).toFixed(2)}%`,
                  borderRadius: 9,
                  background: `linear-gradient(90deg, ${palette.main}, ${HUD_COLORS.pink})`,
                  boxShadow: `0 0 12px ${palette.glow}`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const computeExtent = (
  values: number[],
  explicit?: [number, number],
): [number, number] => {
  if (explicit && explicit[1] > explicit[0]) {
    return explicit;
  }
  if (values.length === 0) {
    return [0, 10];
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return [min - span * 0.1, max + span * 0.1];
};

const ScatterChartView: React.FC<{
  points: ScatterPoint[];
  accent: AccentColor;
  trendLine?: boolean;
  xRange?: [number, number];
  yRange?: [number, number];
  xLabel?: string;
  yLabel?: string;
}> = ({
  points,
  accent,
  trendLine = false,
  xRange,
  yRange,
  xLabel,
  yLabel,
}) => {
  const frame = useCurrentFrame();
  const margin = { top: 70, right: 64, bottom: xLabel ? 80 : 54, left: 102 };
  const plotW = SVG_W - margin.left - margin.right;
  const plotH = SVG_H - margin.top - margin.bottom;

  const [rawXMin, rawXMax] = computeExtent(
    points.map((p) => p.x),
    xRange,
  );
  const [rawYMin, rawYMax] = computeExtent(
    points.map((p) => p.y),
    yRange,
  );
  const xScale = generateNiceScale(rawXMin, rawXMax, 7);
  const yScale = generateNiceScale(rawYMin, rawYMax, 5);
  const xMin = xScale.min;
  const xMax = xScale.max;
  const yMin = yScale.min;
  const yMax = yScale.max;
  const xSpan = Math.max(1e-6, xMax - xMin);
  const ySpan = Math.max(1e-6, yMax - yMin);

  const toSvgX = (x: number): number =>
    margin.left + ((x - xMin) / xSpan) * plotW;
  const toSvgY = (y: number): number =>
    margin.top + plotH - ((y - yMin) / ySpan) * plotH;

  // Group legend mapping
  const groupAccents = new Map<string, AccentColor>();
  const defaultOrder: AccentColor[] = ["cyan", "pink", "emerald", "amber"];
  for (const pt of points) {
    if (pt.group && !groupAccents.has(pt.group)) {
      groupAccents.set(
        pt.group,
        pt.accent ?? defaultOrder[groupAccents.size % defaultOrder.length],
      );
    }
  }

  // OLS Linear Regression + Pearson r
  let reg: { slope: number; intercept: number; r: number } | null = null;
  if (trendLine && points.length >= 2) {
    const n = points.length;
    const meanX = points.reduce((s, p) => s + p.x, 0) / n;
    const meanY = points.reduce((s, p) => s + p.y, 0) / n;
    let num = 0;
    let denX = 0;
    let denY = 0;
    for (const p of points) {
      const dx = p.x - meanX;
      const dy = p.y - meanY;
      num += dx * dy;
      denX += dx * dx;
      denY += dy * dy;
    }
    if (denX > 0) {
      const slope = num / denX;
      const intercept = meanY - slope * meanX;
      const r = denY > 0 ? num / Math.sqrt(denX * denY) : 0;
      reg = { slope, intercept, r };
    }
  }

  const trendProgress = interpolate(frame, [20, 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const clipY = (y: number): number => Math.max(yMin, Math.min(yMax, y));

  return (
    <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{ width: "100%", height: "100%" }}>
      {/* Horizontal grid & Y ticks */}
      {yScale.ticks.map((val, i) => {
        const y = toSvgY(val);
        return (
          <g key={`hy-${i}`}>
            <line
              x1={margin.left}
              y1={y}
              x2={margin.left + plotW}
              y2={y}
              stroke="rgba(0, 240, 255, 0.14)"
              strokeDasharray={i === 0 ? undefined : "6 6"}
              strokeWidth={i === 0 ? 1.5 : 1}
            />
            <text
              x={margin.left - 14}
              y={y + 6}
              textAnchor="end"
              fill={HUD_COLORS.textMuted}
              fontFamily={HUD_FONTS.mono}
              fontSize={16}
            >
              {formatTick(val)}
            </text>
          </g>
        );
      })}

      {/* Vertical grid & X ticks */}
      {xScale.ticks.map((val, i) => {
        const x = toSvgX(val);
        return (
          <g key={`vx-${i}`}>
            <line
              x1={x}
              y1={margin.top}
              x2={x}
              y2={margin.top + plotH}
              stroke="rgba(0, 240, 255, 0.12)"
              strokeDasharray={i === 0 ? undefined : "6 6"}
              strokeWidth={i === 0 ? 1.5 : 1}
            />
            <text
              x={x}
              y={margin.top + plotH + 28}
              textAnchor="middle"
              fill={HUD_COLORS.textMuted}
              fontFamily={HUD_FONTS.mono}
              fontSize={16}
            >
              {formatTick(val)}
            </text>
          </g>
        );
      })}

      {yLabel ? (
        <text
          x={28}
          y={margin.top + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 28 ${margin.top + plotH / 2})`}
          fill={HUD_COLORS.textSecondary}
          fontFamily={HUD_FONTS.sans}
          fontSize={18}
          fontWeight={600}
        >
          {yLabel}
        </text>
      ) : null}

      {xLabel ? (
        <text
          x={margin.left + plotW / 2}
          y={SVG_H - 12}
          textAnchor="middle"
          fill={HUD_COLORS.textSecondary}
          fontFamily={HUD_FONTS.sans}
          fontSize={18}
          fontWeight={600}
        >
          {xLabel}
        </text>
      ) : null}

      {/* Regression line */}
      {reg ? (
        <g opacity={trendProgress}>
          {(() => {
            const x1 = xMin;
            const y1 = clipY(reg.slope * x1 + reg.intercept);
            const x2 = xMin + (xMax - xMin) * trendProgress;
            const y2 = clipY(reg.slope * x2 + reg.intercept);
            return (
              <line
                x1={toSvgX(x1)}
                y1={toSvgY(y1)}
                x2={toSvgX(x2)}
                y2={toSvgY(y2)}
                stroke={HUD_COLORS.amber}
                strokeWidth={3}
                strokeDasharray="10 7"
              />
            );
          })()}
          <g transform={`translate(${margin.left}, 12)`}>
            <rect
              width={194}
              height={36}
              rx={8}
              fill="rgba(14, 30, 62, 0.94)"
              stroke="rgba(255, 184, 0, 0.55)"
              strokeWidth={1.5}
            />
            <text
              x={97}
              y={24}
              textAnchor="middle"
              fill={HUD_COLORS.amber}
              fontFamily={HUD_FONTS.mono}
              fontSize={17}
              fontWeight={700}
            >
              Pearson r = {reg.r.toFixed(2)}
            </text>
          </g>
        </g>
      ) : null}

      {/* Legend for groups (positioned above top gridline to avoid overlapping points) */}
      {groupAccents.size > 0 ? (
        <g
          transform={`translate(${margin.left + plotW - groupAccents.size * 182 + 10}, 12)`}
        >
          {Array.from(groupAccents.entries()).map(([groupName, grpAccent], gIdx) => {
            const palette = getAccentPalette(grpAccent);
            return (
              <g key={groupName} transform={`translate(${gIdx * 182}, 0)`}>
                <rect
                  width={172}
                  height={36}
                  rx={8}
                  fill="rgba(10, 22, 46, 0.94)"
                  stroke={palette.border}
                  strokeWidth={1.2}
                />
                <circle cx={20} cy={18} r={6} fill={palette.main} />
                <text
                  x={36}
                  y={24}
                  fill={HUD_COLORS.textPrimary}
                  fontFamily={HUD_FONTS.sans}
                  fontSize={16}
                  fontWeight={600}
                >
                  {groupName}
                </text>
              </g>
            );
          })}
        </g>
      ) : null}

      {/* Scatter points */}
      {points.map((pt, idx) => {
        const ptAccent =
          pt.accent ??
          (pt.group ? groupAccents.get(pt.group) : undefined) ??
          accent;
        const palette = getAccentPalette(ptAccent);
        const reveal = interpolate(
          frame,
          [8 + (idx % 12) * 2.5, 20 + (idx % 12) * 2.5],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          },
        );
        const cx = toSvgX(pt.x);
        const cy = toSvgY(pt.y);

        return (
          <g key={idx} opacity={reveal}>
            <circle cx={cx} cy={cy} r={14 * reveal} fill={palette.main} fillOpacity={0.22} />
            <circle
              cx={cx}
              cy={cy}
              r={7 * reveal}
              fill={palette.main}
              stroke={HUD_COLORS.bgBase}
              strokeWidth={2}
            />
            {pt.label ? (
              <text
                x={cx}
                y={cy - 14}
                textAnchor="middle"
                fill={HUD_COLORS.textSecondary}
                fontFamily={HUD_FONTS.sans}
                fontSize={15}
                fontWeight={600}
              >
                {pt.label}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

const HeatmapChartView: React.FC<{
  xCategories: string[];
  yCategories: string[];
  matrix: number[][];
  valueRange?: [number, number];
  showValues?: boolean;
  colorScale?: "cyan-pink" | "cyan" | "diverging";
}> = ({
  xCategories,
  yCategories,
  matrix,
  valueRange,
  showValues = true,
  colorScale = "diverging",
}) => {
  const frame = useCurrentFrame();
  const rows = Math.max(1, yCategories.length);
  const cols = Math.max(1, xCategories.length);

  const flatVals = matrix.flat();
  const [vMin, vMax] = valueRange ?? [
    flatVals.length ? Math.min(...flatVals) : -1,
    flatVals.length ? Math.max(...flatVals) : 1,
  ];
  const vSpan = Math.max(1e-6, vMax - vMin);

  const topHeaderH = 48;
  const bottomPad = 14;
  const yLabelColW = 140;
  const legendBlockW = 130;

  const availH = SVG_H - topHeaderH - bottomPad;
  const cellH = Math.min(72, Math.floor(availH / rows));
  const maxGridW = SVG_W - yLabelColW - legendBlockW - 60;
  const cellW = Math.min(120, Math.floor(maxGridW / cols));

  const gridW = cols * cellW;
  const gridH = rows * cellH;
  const totalBlockW = yLabelColW + gridW + 38 + legendBlockW;
  const originX = Math.max(24, Math.floor((SVG_W - totalBlockW) / 2) + yLabelColW);
  const originY = Math.floor((SVG_H - topHeaderH - gridH) / 2) + topHeaderH;

  const labelFontSize = Math.max(15, Math.min(20, Math.round(cellH * 0.36)));
  const valFontSize = Math.max(14, Math.min(20, Math.round(cellH * 0.34)));

  return (
    <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{ width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="hudHeatmapScale" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={rgbString(getHeatmapRgb(1, colorScale))} />
          <stop offset="50%" stopColor={rgbString(getHeatmapRgb(0.5, colorScale))} />
          <stop offset="100%" stopColor={rgbString(getHeatmapRgb(0, colorScale))} />
        </linearGradient>
      </defs>

      {/* X category headers */}
      {xCategories.map((cat, cIdx) => (
        <text
          key={`xc-${cIdx}`}
          x={originX + cIdx * cellW + cellW / 2}
          y={originY - 16}
          textAnchor="middle"
          fill={HUD_COLORS.textPrimary}
          fontFamily={HUD_FONTS.sans}
          fontSize={labelFontSize}
          fontWeight={700}
        >
          {cat}
        </text>
      ))}

      {/* Y category headers & cells */}
      {yCategories.map((yCat, rIdx) => {
        const y = originY + rIdx * cellH;
        return (
          <g key={`yr-${rIdx}`}>
            <text
              x={originX - 16}
              y={y + cellH / 2 + 6}
              textAnchor="end"
              fill={HUD_COLORS.textPrimary}
              fontFamily={HUD_FONTS.sans}
              fontSize={labelFontSize}
              fontWeight={700}
            >
              {yCat}
            </text>

            {xCategories.map((_, cIdx) => {
              const rawVal = matrix[rIdx]?.[cIdx] ?? 0;
              const norm = (rawVal - vMin) / vSpan;
              const rgb = getHeatmapRgb(norm, colorScale);
              const textColor =
                relativeLuminance(rgb) > 0.54
                  ? HUD_COLORS.bgBase
                  : HUD_COLORS.textPrimary;

              const cellReveal = interpolate(
                frame,
                [6 + (rIdx + cIdx) * 1.6, 16 + (rIdx + cIdx) * 1.6],
                [0, 1],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(0.16, 1, 0.3, 1),
                },
              );

              const x = originX + cIdx * cellW;
              return (
                <g key={`c-${rIdx}-${cIdx}`} opacity={cellReveal}>
                  <rect
                    x={x + 2}
                    y={y + 2}
                    width={cellW - 4}
                    height={cellH - 4}
                    rx={5}
                    fill={rgbString(rgb)}
                    stroke="rgba(5, 11, 24, 0.85)"
                    strokeWidth={1.5}
                  />
                  {showValues ? (
                    <text
                      x={x + cellW / 2}
                      y={y + cellH / 2 + valFontSize * 0.35}
                      textAnchor="middle"
                      fill={textColor}
                      fontFamily={HUD_FONTS.mono}
                      fontSize={valFontSize}
                      fontWeight={700}
                    >
                      {Number.isInteger(rawVal) ? rawVal : rawVal.toFixed(2)}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Vertical color scale bar */}
      <g transform={`translate(${originX + gridW + 38}, ${originY})`}>
        <rect
          x={0}
          y={0}
          width={22}
          height={gridH}
          rx={6}
          fill="url(#hudHeatmapScale)"
          stroke="rgba(0, 240, 255, 0.35)"
          strokeWidth={1.5}
        />
        <text
          x={32}
          y={14}
          fill={HUD_COLORS.textPrimary}
          fontFamily={HUD_FONTS.mono}
          fontSize={16}
          fontWeight={700}
        >
          {formatTick(vMax)}
        </text>
        <text
          x={32}
          y={gridH / 2 + 5}
          fill={HUD_COLORS.textMuted}
          fontFamily={HUD_FONTS.mono}
          fontSize={16}
        >
          {formatTick((vMin + vMax) / 2)}
        </text>
        <text
          x={32}
          y={gridH - 2}
          fill={HUD_COLORS.textPrimary}
          fontFamily={HUD_FONTS.mono}
          fontSize={16}
          fontWeight={700}
        >
          {formatTick(vMin)}
        </text>
      </g>
    </svg>
  );
};

export const DataChart: React.FC<DataChartProps> = ({
  eyebrow,
  title,
  accent = "cyan",
  source_slides,
  chartType,
  chartTitle,
  xLabel,
  yLabel,
  unit,
  callout,
  data = [],
  points = [],
  trendLine,
  xRange,
  yRange,
  xCategories = [],
  yCategories = [],
  matrix = [],
  valueRange,
  showValues = true,
  colorScale = "diverging",
}) => {
  const frame = useCurrentFrame();
  const palette = getAccentPalette(accent);
  const panelReveal = interpolate(frame, [4, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <StageViewport>
      <SceneHeader
        eyebrow={eyebrow}
        title={title}
        accent={accent}
        sourceSlides={source_slides}
      />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          opacity: panelReveal,
          translate: `0px ${interpolate(panelReveal, [0, 1], [16, 0])}px`,
        }}
      >
        <HudPanel
          accent={accent}
          style={{
            flex: 1,
            padding: "20px 26px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
            minHeight: 0,
          }}
        >
          {/* Sub-header inside chart panel */}
          {chartTitle || callout ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                flexShrink: 0,
                paddingBottom: 8,
                borderBottom: "1px solid rgba(0, 240, 255, 0.16)",
              }}
            >
              <div
                style={{
                  fontFamily: HUD_FONTS.sans,
                  fontSize: 22,
                  fontWeight: 700,
                  lineHeight: 1.32,
                  color: HUD_COLORS.textPrimary,
                }}
              >
                {chartTitle || ""}
              </div>
              {callout ? (
                <div
                  style={{
                    padding: "6px 14px",
                    borderRadius: 999,
                    backgroundColor: palette.soft,
                    border: `1px solid ${palette.border}`,
                    fontFamily: HUD_FONTS.sans,
                    fontSize: 16,
                    fontWeight: 700,
                    color: palette.main,
                    lineHeight: 1.3,
                    flexShrink: 0,
                  }}
                >
                  {callout}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Chart plot area */}
          <div style={{ flex: 1, minHeight: 0 }}>
            {chartType === "bar" ? (
              <BarChartView
                data={data}
                accent={accent}
                unit={unit}
                xLabel={xLabel}
                yLabel={yLabel}
              />
            ) : null}

            {chartType === "line" ? (
              <LineChartView
                data={data}
                accent={accent}
                unit={unit}
                xLabel={xLabel}
                yLabel={yLabel}
              />
            ) : null}

            {chartType === "progress" ? (
              <ProgressChartView data={data} accent={accent} unit={unit} />
            ) : null}

            {chartType === "scatter" ? (
              <ScatterChartView
                points={points}
                accent={accent}
                trendLine={trendLine}
                xRange={xRange}
                yRange={yRange}
                xLabel={xLabel}
                yLabel={yLabel}
              />
            ) : null}

            {chartType === "heatmap" ? (
              <HeatmapChartView
                xCategories={xCategories}
                yCategories={yCategories}
                matrix={matrix}
                valueRange={valueRange}
                showValues={showValues}
                colorScale={colorScale}
              />
            ) : null}
          </div>
        </HudPanel>
      </div>
    </StageViewport>
  );
};
