import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  AccentColor,
  HUD_COLORS,
  HUD_FONTS,
  HUD_SAFE_ZONES,
  getAccentPalette,
} from "./hudTheme";

type CornerBracketsProps = {
  size?: number;
  thickness?: number;
  offset?: number;
  topLeftColor?: string;
  topRightColor?: string;
  bottomLeftColor?: string;
  bottomRightColor?: string;
};

export const CornerBrackets: React.FC<CornerBracketsProps> = ({
  size = 18,
  thickness = 2.5,
  offset = 0,
  topLeftColor = HUD_COLORS.cyan,
  topRightColor = HUD_COLORS.pink,
  bottomLeftColor = HUD_COLORS.pink,
  bottomRightColor = HUD_COLORS.cyan,
}) => {
  const baseStyle: React.CSSProperties = {
    position: "absolute",
    width: size,
    height: size,
    pointerEvents: "none",
  };

  return (
    <>
      <div
        style={{
          ...baseStyle,
          top: offset,
          left: offset,
          borderTop: `${thickness}px solid ${topLeftColor}`,
          borderLeft: `${thickness}px solid ${topLeftColor}`,
          boxShadow: `-2px -2px 10px ${topLeftColor}44`,
        }}
      />
      <div
        style={{
          ...baseStyle,
          top: offset,
          right: offset,
          borderTop: `${thickness}px solid ${topRightColor}`,
          borderRight: `${thickness}px solid ${topRightColor}`,
          boxShadow: `2px -2px 10px ${topRightColor}44`,
        }}
      />
      <div
        style={{
          ...baseStyle,
          bottom: offset,
          left: offset,
          borderBottom: `${thickness}px solid ${bottomLeftColor}`,
          borderLeft: `${thickness}px solid ${bottomLeftColor}`,
          boxShadow: `-2px 2px 10px ${bottomLeftColor}44`,
        }}
      />
      <div
        style={{
          ...baseStyle,
          bottom: offset,
          right: offset,
          borderBottom: `${thickness}px solid ${bottomRightColor}`,
          borderRight: `${thickness}px solid ${bottomRightColor}`,
          boxShadow: `2px 2px 10px ${bottomRightColor}44`,
        }}
      />
    </>
  );
};

type HudFrameProps = {
  children: React.ReactNode;
};

export const HudFrame: React.FC<HudFrameProps> = ({ children }) => {
  const frame = useCurrentFrame();
  const bracketReveal = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: HUD_COLORS.bgBase,
        fontFamily: HUD_FONTS.sans,
        color: HUD_COLORS.textPrimary,
        overflow: "hidden",
      }}
    >
      {/* Subtle HUD coordinate grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(to right, ${HUD_COLORS.grid} 1px, transparent 1px),
            linear-gradient(to bottom, ${HUD_COLORS.grid} 1px, transparent 1px)
          `,
          backgroundSize: "64px 64px",
          opacity: 0.38,
          pointerEvents: "none",
        }}
      />

      {/* Ambient corner glows (lightweight radial gradients) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            radial-gradient(circle at 8% 10%, rgba(0, 240, 255, 0.14), transparent 36%),
            radial-gradient(circle at 92% 90%, rgba(255, 46, 147, 0.12), transparent 38%)
          `,
          pointerEvents: "none",
        }}
      />

      {/* Outer HUD viewport frame */}
      <div
        style={{
          position: "absolute",
          top: 14,
          left: 20,
          right: 20,
          bottom: 14,
          border: "1px solid rgba(0, 240, 255, 0.16)",
          borderRadius: 6,
          opacity: bracketReveal,
          pointerEvents: "none",
        }}
      >
        <CornerBrackets size={26} thickness={3} offset={-1} />
      </div>

      {/* Tiny telemetry labels outside safe zones */}
      <div
        style={{
          position: "absolute",
          bottom: 4,
          left: 34,
          fontFamily: HUD_FONTS.mono,
          fontSize: 11,
          letterSpacing: "0.14em",
          color: HUD_COLORS.textMuted,
          opacity: 0.72,
          pointerEvents: "none",
        }}
      >
        SYS // COURSE-VIDEO-FACTORY · 1920×1080 · 30FPS
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 4,
          right: 34,
          fontFamily: HUD_FONTS.mono,
          fontSize: 11,
          letterSpacing: "0.14em",
          color: HUD_COLORS.textMuted,
          opacity: 0.72,
          pointerEvents: "none",
        }}
      >
        HUD.ACTIVE // VI-VN
      </div>

      {children}
    </AbsoluteFill>
  );
};

type HudPanelProps = {
  children: React.ReactNode;
  accent?: AccentColor;
  showCorners?: boolean;
  style?: React.CSSProperties;
};

export const HudPanel: React.FC<HudPanelProps> = ({
  children,
  accent = "cyan",
  showCorners = true,
  style,
}) => {
  const palette = getAccentPalette(accent);

  return (
    <div
      style={{
        position: "relative",
        backgroundColor: HUD_COLORS.bgPanel,
        border: `1px solid ${palette.border}`,
        borderRadius: 10,
        boxSizing: "border-box",
        boxShadow: `0 12px 32px rgba(0, 0, 0, 0.42), inset 0 0 24px rgba(0, 240, 255, 0.04)`,
        ...style,
      }}
    >
      {showCorners ? (
        <CornerBrackets
          size={14}
          thickness={2}
          offset={-1}
          topLeftColor={palette.main}
          bottomRightColor={palette.main}
          topRightColor={accent === "pink" ? HUD_COLORS.cyan : HUD_COLORS.pink}
          bottomLeftColor={accent === "pink" ? HUD_COLORS.cyan : HUD_COLORS.pink}
        />
      ) : null}
      {children}
    </div>
  );
};

type SceneHeaderProps = {
  eyebrow?: string;
  title?: string;
  accent?: AccentColor;
  sourceSlides?: string;
};

const formatSlideBadge = (raw: string): string => {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "";
  }
  return /^slide\b/i.test(trimmed) ? trimmed.toUpperCase() : `SLIDE ${trimmed}`;
};

export const SceneHeader: React.FC<SceneHeaderProps> = ({
  eyebrow,
  title,
  accent = "cyan",
  sourceSlides,
}) => {
  const frame = useCurrentFrame();
  const palette = getAccentPalette(accent);

  const progress = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  if (!eyebrow && !title && !sourceSlides) {
    return null;
  }

  const slideBadge = sourceSlides ? formatSlideBadge(sourceSlides) : "";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 20,
        marginBottom: 18,
        paddingTop: 4,
        paddingBottom: 4,
        opacity: progress,
        translate: `0px ${interpolate(progress, [0, 1], [12, 0])}px`,
      }}
    >
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        {eyebrow ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                width: 24,
                height: 3,
                backgroundColor: palette.main,
                boxShadow: `0 0 10px ${palette.glow}`,
                borderRadius: 2,
              }}
            />
            <span
              style={{
                fontFamily: HUD_FONTS.sans,
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: palette.main,
                lineHeight: 1.3,
                paddingTop: 2,
                paddingBottom: 2,
              }}
            >
              {eyebrow}
            </span>
          </div>
        ) : null}
        {title ? (
          <h1
            style={{
              margin: 0,
              paddingTop: 2,
              paddingBottom: 4,
              fontFamily: HUD_FONTS.sans,
              fontSize: 44,
              fontWeight: 800,
              lineHeight: 1.24,
              color: HUD_COLORS.textPrimary,
              letterSpacing: "-0.01em",
            }}
          >
            {title}
          </h1>
        ) : null}
      </div>

      {slideBadge ? (
        <div
          style={{
            padding: "8px 16px",
            borderRadius: 9,
            backgroundColor: palette.soft,
            border: `1.5px solid ${palette.border}`,
            boxShadow: `0 0 16px ${palette.glow}`,
            fontFamily: HUD_FONTS.mono,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: "0.08em",
            color: palette.main,
            whiteSpace: "nowrap",
            flexShrink: 0,
            marginTop: 6,
          }}
        >
          {slideBadge}
        </div>
      ) : null}
    </div>
  );
};

export const StageViewport: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: HUD_SAFE_ZONES.stageTop,
        left: HUD_SAFE_ZONES.marginX,
        width: HUD_SAFE_ZONES.contentWidth,
        height: HUD_SAFE_ZONES.stageHeight,
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      {children}
    </div>
  );
};
