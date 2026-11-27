import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { HudPanel, SceneHeader, StageViewport } from "./HudFrame";
import {
  HUD_COLORS,
  HUD_FONTS,
  ProcessFlowProps,
  getAccentPalette,
} from "./hudTheme";

export const ProcessFlow: React.FC<ProcessFlowProps> = ({
  eyebrow,
  title,
  accent = "cyan",
  source_slides,
  layout = "horizontal",
  highlightSentenceMap,
  activeSentenceIndex,
  steps,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const useGrid = layout === "grid" || steps.length > 5;
  const stepCount = Math.max(1, steps.length);

  // Determine which step is currently highlighted
  let highlightedIdx = -1;
  if (
    typeof activeSentenceIndex === "number" &&
    highlightSentenceMap &&
    activeSentenceIndex < highlightSentenceMap.length
  ) {
    highlightedIdx = highlightSentenceMap[activeSentenceIndex];
  } else if (frame >= 18) {
    const progress = interpolate(
      frame,
      [18, Math.max(24, durationInFrames - 12)],
      [0, stepCount - 0.01],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      },
    );
    highlightedIdx = Math.floor(progress);
  }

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
          display: useGrid ? "grid" : "flex",
          ...(useGrid
            ? {
                gridTemplateColumns: `repeat(${Math.min(3, stepCount)}, minmax(0, 1fr))`,
                gap: 22,
                alignContent: "center",
              }
            : {
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
              }),
        }}
      >
        {steps.map((step, idx) => {
          const stepStart = 8 + idx * 8;
          const reveal = interpolate(frame, [stepStart, stepStart + 14], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });

          const stepAccent = step.accent ?? (idx % 2 === 0 ? accent : "pink");
          const palette = getAccentPalette(stepAccent);
          const isHighlighted = idx === highlightedIdx;
          const arrowReveal = interpolate(
            frame,
            [stepStart + 6, stepStart + 16],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            },
          );

          return (
            <React.Fragment key={step.id || idx}>
              <div
                style={{
                  flex: useGrid ? undefined : 1,
                  minWidth: 0,
                  opacity: reveal,
                  translate: `0px ${interpolate(reveal, [0, 1], [22, 0])}px`,
                }}
              >
                <HudPanel
                  accent={stepAccent}
                  style={{
                    padding: "24px 22px",
                    minHeight: useGrid ? 245 : 360,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 14,
                    backgroundColor: isHighlighted
                      ? HUD_COLORS.bgElevated
                      : HUD_COLORS.bgPanel,
                    border: `1.5px solid ${
                      isHighlighted ? palette.main : palette.border
                    }`,
                    boxShadow: isHighlighted
                      ? `0 0 28px ${palette.glow}, inset 0 0 24px ${palette.soft}`
                      : `0 10px 28px rgba(0, 0, 0, 0.42)`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 10,
                        backgroundColor: palette.soft,
                        border: `1.5px solid ${palette.main}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: HUD_FONTS.mono,
                        fontSize: 22,
                        fontWeight: 800,
                        color: palette.main,
                        boxShadow: isHighlighted
                          ? `0 0 14px ${palette.glow}`
                          : "none",
                        flexShrink: 0,
                      }}
                    >
                      {String(step.stepNumber ?? idx + 1).padStart(2, "0")}
                    </div>

                    {step.badge ? (
                      <span
                        style={{
                          padding: "5px 12px",
                          borderRadius: 999,
                          backgroundColor: palette.soft,
                          border: `1px solid ${palette.border}`,
                          fontFamily: HUD_FONTS.sans,
                          fontSize: 15,
                          fontWeight: 700,
                          color: palette.main,
                          lineHeight: 1.35,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {step.badge}
                      </span>
                    ) : null}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                      flex: 1,
                      justifyContent: "center",
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        paddingTop: 2,
                        paddingBottom: 2,
                        fontFamily: HUD_FONTS.sans,
                        fontSize: 26,
                        fontWeight: 700,
                        lineHeight: 1.28,
                        color: HUD_COLORS.textPrimary,
                      }}
                    >
                      {step.title}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontFamily: HUD_FONTS.sans,
                        fontSize: 20,
                        fontWeight: 400,
                        lineHeight: 1.45,
                        color: HUD_COLORS.textSecondary,
                      }}
                    >
                      {step.description}
                    </p>
                  </div>

                  {/* Bottom progress indicator */}
                  <div
                    style={{
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: "rgba(255, 255, 255, 0.08)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: isHighlighted ? "100%" : "42%",
                        backgroundColor: palette.main,
                        boxShadow: `0 0 8px ${palette.glow}`,
                      }}
                    />
                  </div>
                </HudPanel>
              </div>

              {!useGrid && idx < steps.length - 1 ? (
                <div
                  style={{
                    width: 34,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    opacity: arrowReveal,
                    scale: interpolate(arrowReveal, [0, 1], [0.6, 1]),
                  }}
                >
                  <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
                    <path
                      d="M4 17H28M28 17L19 8M28 17L19 26"
                      stroke={HUD_COLORS.cyan}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </StageViewport>
  );
};
