import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import {
  HUD_COLORS,
  HUD_FONTS,
  HUD_SAFE_ZONES,
  StageItem,
} from "./hudTheme";

type ProgressHeaderProps = {
  courseTitle: string;
  subject?: string;
  stages: StageItem[];
  activeStageIndex: number;
  stageProgress?: number;
};

export const ProgressHeader: React.FC<ProgressHeaderProps> = ({
  courseTitle,
  subject,
  stages,
  activeStageIndex,
  stageProgress = 0.5,
}) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const normalizedStages = stages.slice(0, 4);
  const clampedProgress = Math.max(0, Math.min(1, stageProgress));

  return (
    <div
      style={{
        position: "absolute",
        top: HUD_SAFE_ZONES.headerTop,
        left: HUD_SAFE_ZONES.marginX,
        width: HUD_SAFE_ZONES.contentWidth,
        height: HUD_SAFE_ZONES.headerHeight,
        display: "flex",
        alignItems: "center",
        gap: 24,
        padding: "12px 20px",
        backgroundColor: "rgba(9, 20, 42, 0.9)",
        border: "1px solid rgba(0, 240, 255, 0.28)",
        borderRadius: 12,
        boxSizing: "border-box",
        boxShadow: "0 8px 26px rgba(0, 0, 0, 0.45)",
        opacity: enter,
      }}
    >
      {/* Left course badge */}
      <div
        style={{
          width: 400,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 4,
          borderRight: "1px solid rgba(0, 240, 255, 0.22)",
          paddingRight: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: HUD_COLORS.cyan,
              boxShadow: `0 0 8px ${HUD_COLORS.cyan}`,
              display: "inline-block",
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: HUD_FONTS.mono,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: HUD_COLORS.cyan,
              lineHeight: 1.3,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {subject || "BÀI GIẢNG HUD"}
          </span>
        </div>
        <div
          style={{
            fontFamily: HUD_FONTS.sans,
            fontSize: 20,
            fontWeight: 700,
            lineHeight: 1.3,
            color: HUD_COLORS.textPrimary,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            paddingTop: 2,
            paddingBottom: 2,
          }}
        >
          {courseTitle}
        </div>
      </div>

      {/* Right 4-stage HUD bar */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 14,
          alignItems: "center",
        }}
      >
        {normalizedStages.map((stage, idx) => {
          const isCompleted = idx < activeStageIndex;
          const isActive = idx === activeStageIndex;

          const fillRatio = isCompleted ? 1 : isActive ? clampedProgress : 0;
          const borderColor = isActive
            ? HUD_COLORS.cyan
            : isCompleted
              ? "rgba(0, 229, 153, 0.55)"
              : "rgba(124, 142, 168, 0.24)";

          const labelColor = isActive
            ? HUD_COLORS.textPrimary
            : isCompleted
              ? HUD_COLORS.emerald
              : HUD_COLORS.textMuted;

          const bgColor = isActive
            ? "rgba(0, 240, 255, 0.12)"
            : isCompleted
              ? "rgba(0, 229, 153, 0.08)"
              : "rgba(15, 29, 58, 0.65)";

          return (
            <div
              key={stage.id || idx}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 8,
                padding: "9px 14px",
                borderRadius: 8,
                backgroundColor: bgColor,
                border: `1px solid ${borderColor}`,
                boxShadow: isActive
                  ? `0 0 14px rgba(0, 240, 255, 0.22)`
                  : "none",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: HUD_FONTS.mono,
                    fontSize: 13,
                    fontWeight: 800,
                    flexShrink: 0,
                    backgroundColor: isActive
                      ? HUD_COLORS.cyan
                      : isCompleted
                        ? HUD_COLORS.emerald
                        : "rgba(124, 142, 168, 0.2)",
                    color:
                      isActive || isCompleted
                        ? HUD_COLORS.bgBase
                        : HUD_COLORS.textMuted,
                  }}
                >
                  {isCompleted ? "✓" : `0${idx + 1}`}
                </div>
                <span
                  style={{
                    fontFamily: HUD_FONTS.sans,
                    fontSize: 16,
                    fontWeight: isActive ? 700 : 600,
                    lineHeight: 1.32,
                    color: labelColor,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    paddingTop: 1,
                    paddingBottom: 1,
                  }}
                >
                  {stage.short_label || stage.label}
                </span>
              </div>

              {/* Stage progress bar */}
              <div
                style={{
                  height: 4,
                  width: "100%",
                  borderRadius: 2,
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${Math.round(fillRatio * 100)}%`,
                    borderRadius: 2,
                    background: isCompleted
                      ? HUD_COLORS.emerald
                      : `linear-gradient(90deg, ${HUD_COLORS.cyan}, ${HUD_COLORS.pink})`,
                    boxShadow: isActive
                      ? `0 0 8px ${HUD_COLORS.cyanGlow}`
                      : "none",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
