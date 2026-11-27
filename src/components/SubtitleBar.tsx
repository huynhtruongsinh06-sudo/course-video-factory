import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import {
  HUD_COLORS,
  HUD_FONTS,
  HUD_SAFE_ZONES,
  SubtitleCue,
} from "./hudTheme";

type SubtitleBarProps = {
  subtitles?: SubtitleCue[];
  activeText?: string;
};

export const SubtitleBar: React.FC<SubtitleBarProps> = ({
  subtitles = [],
  activeText,
}) => {
  const frame = useCurrentFrame();

  const matchedCue = subtitles.find(
    (cue) => frame >= cue.start_frame && frame < cue.end_frame,
  );

  const text = activeText ?? matchedCue?.text ?? "";
  if (!text) {
    return null;
  }

  let opacity = 1;
  if (matchedCue && !activeText) {
    const fadeIn = interpolate(
      frame,
      [matchedCue.start_frame, matchedCue.start_frame + 5],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      },
    );
    const fadeOut = interpolate(
      frame,
      [Math.max(matchedCue.start_frame, matchedCue.end_frame - 4), matchedCue.end_frame],
      [1, 0],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      },
    );
    opacity = Math.min(fadeIn, fadeOut);
  }

  return (
    <div
      style={{
        position: "absolute",
        top: HUD_SAFE_ZONES.subtitleTop,
        left: HUD_SAFE_ZONES.marginX,
        width: HUD_SAFE_ZONES.contentWidth,
        height: HUD_SAFE_ZONES.subtitleHeight,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "relative",
          maxWidth: 1520,
          padding: "14px 36px",
          backgroundColor: "rgba(6, 14, 30, 0.92)",
          border: "1px solid rgba(0, 240, 255, 0.32)",
          borderRadius: 12,
          boxShadow:
            "0 8px 28px rgba(0, 0, 0, 0.55), 0 0 18px rgba(0, 240, 255, 0.14)",
          opacity,
          display: "flex",
          alignItems: "center",
          gap: 16,
          boxSizing: "border-box",
        }}
      >
        {/* Left & right neon ticks */}
        <div
          style={{
            width: 4,
            height: 36,
            borderRadius: 2,
            backgroundColor: HUD_COLORS.cyan,
            boxShadow: `0 0 10px ${HUD_COLORS.cyanGlow}`,
            flexShrink: 0,
          }}
        />
        <div
          style={{
            fontFamily: HUD_FONTS.sans,
            fontSize: 30,
            fontWeight: 600,
            lineHeight: 1.36,
            color: HUD_COLORS.textPrimary,
            textAlign: "center",
            paddingTop: 2,
            paddingBottom: 2,
          }}
        >
          {text}
        </div>
        <div
          style={{
            width: 4,
            height: 36,
            borderRadius: 2,
            backgroundColor: HUD_COLORS.pink,
            boxShadow: `0 0 10px ${HUD_COLORS.pinkGlow}`,
            flexShrink: 0,
          }}
        />
      </div>
    </div>
  );
};
