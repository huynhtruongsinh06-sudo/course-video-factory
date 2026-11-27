import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { HudPanel, SceneHeader, StageViewport } from "./HudFrame";
import {
  HUD_COLORS,
  HUD_FONTS,
  WorkedExampleProps,
  getAccentPalette,
} from "./hudTheme";

export const WorkedExample: React.FC<WorkedExampleProps> = ({
  eyebrow,
  title,
  accent = "cyan",
  source_slides,
  problemTitle = "ĐỀ BÀI & THÔNG SỐ ĐẦU VÀO",
  problemSummary,
  given,
  steps,
  highlightSentenceMap,
  activeSentenceIndex,
  finalAnswer,
  common_mistake,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const mainPalette = getAccentPalette(accent);

  const leftReveal = interpolate(frame, [4, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const stepCount = Math.max(1, steps.length);
  let activeStepIdx = stepCount - 1;
  if (
    typeof activeSentenceIndex === "number" &&
    highlightSentenceMap &&
    activeSentenceIndex < highlightSentenceMap.length
  ) {
    activeStepIdx = highlightSentenceMap[activeSentenceIndex];
  } else if (frame >= 16) {
    const prog = interpolate(
      frame,
      [16, Math.max(24, durationInFrames - 16)],
      [0, stepCount - 0.01],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      },
    );
    activeStepIdx = Math.floor(prog);
  }

  const mistakeReveal = interpolate(
    frame,
    [Math.max(24, durationInFrames * 0.55), Math.max(36, durationInFrames * 0.55 + 14)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    },
  );

  const isCompact = steps.length >= 4;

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
          display: "grid",
          gridTemplateColumns: "550px minmax(0, 1fr)",
          gap: 22,
        }}
      >
        {/* Left Column: Fixed Problem Statement & Given Parameters Table */}
        <div
          style={{
            display: "flex",
            minHeight: 0,
            opacity: leftReveal,
            translate: `${interpolate(leftReveal, [0, 1], [-18, 0])}px 0px`,
          }}
        >
          <HudPanel
            accent={accent}
            style={{
              flex: 1,
              padding: "20px 22px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 14,
              minHeight: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                minHeight: 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: 8,
                  borderBottom: `1px solid ${mainPalette.border}`,
                }}
              >
                <span
                  style={{
                    fontFamily: HUD_FONTS.mono,
                    fontSize: 14,
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: mainPalette.main,
                  }}
                >
                  {problemTitle}
                </span>
                <span
                  style={{
                    padding: "3px 10px",
                    borderRadius: 999,
                    backgroundColor: mainPalette.soft,
                    border: `1px solid ${mainPalette.border}`,
                    fontFamily: HUD_FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    color: mainPalette.main,
                  }}
                >
                  DỮ KIỆN
                </span>
              </div>

              <p
                style={{
                  margin: 0,
                  fontFamily: HUD_FONTS.sans,
                  fontSize: 18,
                  fontWeight: 500,
                  lineHeight: 1.4,
                  color: HUD_COLORS.textSecondary,
                }}
              >
                {problemSummary}
              </p>

              {/* Given parameters table */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  marginTop: 2,
                }}
              >
                {given.slice(0, 6).map((item, idx) => {
                  const p = getAccentPalette(item.accent ?? accent);
                  return (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: "9px 12px",
                        borderRadius: 8,
                        backgroundColor: HUD_COLORS.bgElevated,
                        border: "1px solid rgba(0, 240, 255, 0.16)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          minWidth: 0,
                        }}
                      >
                        <span
                          style={{
                            padding: "3px 9px",
                            borderRadius: 6,
                            backgroundColor: p.soft,
                            border: `1px solid ${p.border}`,
                            fontFamily: HUD_FONTS.mono,
                            fontSize: 16,
                            fontWeight: 800,
                            color: p.main,
                            flexShrink: 0,
                          }}
                        >
                          {item.symbol}
                        </span>
                        <span
                          style={{
                            fontFamily: HUD_FONTS.sans,
                            fontSize: 17,
                            fontWeight: 500,
                            lineHeight: 1.32,
                            color: HUD_COLORS.textSecondary,
                          }}
                        >
                          {item.label}
                        </span>
                      </div>
                      <div
                        style={{
                          fontFamily: HUD_FONTS.mono,
                          fontSize: 18,
                          fontWeight: 800,
                          color: HUD_COLORS.textPrimary,
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        {item.value}
                        {item.unit ? (
                          <span
                            style={{
                              fontFamily: HUD_FONTS.sans,
                              fontSize: 14,
                              fontWeight: 500,
                              color: HUD_COLORS.textMuted,
                              marginLeft: 5,
                            }}
                          >
                            {item.unit}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {finalAnswer ? (
              <div
                style={{
                  padding: "11px 16px",
                  borderRadius: 10,
                  backgroundColor: HUD_COLORS.emeraldSoft,
                  border: `1.5px solid ${HUD_COLORS.emerald}`,
                  boxShadow: `0 0 18px ${HUD_COLORS.emeraldGlow}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    fontFamily: HUD_FONTS.mono,
                    fontSize: 14,
                    fontWeight: 800,
                    color: HUD_COLORS.emerald,
                    letterSpacing: "0.06em",
                  }}
                >
                  ĐÁP SỐ //
                </span>
                <span
                  style={{
                    fontFamily: HUD_FONTS.mono,
                    fontSize: 22,
                    fontWeight: 800,
                    color: HUD_COLORS.textPrimary,
                  }}
                >
                  {finalAnswer}
                </span>
              </div>
            ) : null}
          </HudPanel>
        </div>

        {/* Right Column: Sequential Solution Steps + Common Mistake */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: isCompact ? 10 : 14,
            minHeight: 0,
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: isCompact ? 10 : 14,
              minHeight: 0,
            }}
          >
            {steps.slice(0, 4).map((step, idx) => {
              const stepAccent = step.accent ?? (idx % 2 === 0 ? "cyan" : "pink");
              const p = getAccentPalette(stepAccent);
              const stepStart = 8 + idx * 8;
              const reveal = interpolate(frame, [stepStart, stepStart + 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              });

              const isActive = idx === activeStepIdx;
              const isFuture = idx > activeStepIdx;
              const focusOpacity = isFuture ? 0.42 : isActive ? 1 : 0.88;

              return (
                <div
                  key={idx}
                  style={{
                    opacity: reveal * focusOpacity,
                    translate: `0px ${interpolate(reveal, [0, 1], [14, 0])}px`,
                  }}
                >
                  <HudPanel
                    accent={stepAccent}
                    showCorners={isActive}
                    style={{
                      padding: isCompact ? "12px 18px" : "15px 20px",
                      backgroundColor: isActive
                        ? HUD_COLORS.bgElevated
                        : HUD_COLORS.bgPanel,
                      border: `1.5px solid ${isActive ? p.main : p.border}`,
                      boxShadow: isActive
                        ? `0 0 24px ${p.glow}, inset 0 0 18px ${p.soft}`
                        : "0 8px 22px rgba(0, 0, 0, 0.36)",
                      display: "flex",
                      flexDirection: "column",
                      gap: isCompact ? 6 : 8,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          minWidth: 0,
                        }}
                      >
                        <span
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 7,
                            backgroundColor: isActive ? p.main : p.soft,
                            border: `1px solid ${p.main}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: HUD_FONTS.mono,
                            fontSize: 15,
                            fontWeight: 800,
                            color: isActive ? HUD_COLORS.bgBase : p.main,
                            flexShrink: 0,
                          }}
                        >
                          {String(step.stepNumber ?? idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          style={{
                            fontFamily: HUD_FONTS.sans,
                            fontSize: isCompact ? 19 : 21,
                            fontWeight: 700,
                            lineHeight: 1.3,
                            color: HUD_COLORS.textPrimary,
                          }}
                        >
                          {step.title}
                        </span>
                      </div>

                      <span
                        style={{
                          padding: "4px 12px",
                          borderRadius: 8,
                          backgroundColor: p.soft,
                          border: `1px solid ${p.main}`,
                          fontFamily: HUD_FONTS.mono,
                          fontSize: isCompact ? 17 : 19,
                          fontWeight: 800,
                          color: p.main,
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        {step.result}
                      </span>
                    </div>

                    {step.formula || step.substitution ? (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: 14,
                          padding: "7px 12px",
                          borderRadius: 7,
                          backgroundColor: "rgba(5, 11, 24, 0.72)",
                          border: "1px solid rgba(0, 240, 255, 0.14)",
                        }}
                      >
                        {step.formula ? (
                          <span
                            style={{
                              fontFamily: HUD_FONTS.mono,
                              fontSize: isCompact ? 15 : 17,
                              fontWeight: 600,
                              color: HUD_COLORS.textCode,
                            }}
                          >
                            {step.formula}
                          </span>
                        ) : null}
                        {step.formula && step.substitution ? (
                          <span
                            style={{
                              fontFamily: HUD_FONTS.mono,
                              fontSize: 16,
                              color: HUD_COLORS.textMuted,
                            }}
                          >
                            ⇒
                          </span>
                        ) : null}
                        {step.substitution ? (
                          <span
                            style={{
                              fontFamily: HUD_FONTS.mono,
                              fontSize: isCompact ? 15 : 17,
                              fontWeight: 700,
                              color: HUD_COLORS.textPrimary,
                            }}
                          >
                            {step.substitution}
                          </span>
                        ) : null}
                      </div>
                    ) : null}

                    {step.note ? (
                      <div
                        style={{
                          fontFamily: HUD_FONTS.sans,
                          fontSize: 16,
                          lineHeight: 1.35,
                          color: HUD_COLORS.textSecondary,
                        }}
                      >
                        {step.note}
                      </div>
                    ) : null}
                  </HudPanel>
                </div>
              );
            })}
          </div>

          {common_mistake ? (
            <div
              style={{
                opacity: mistakeReveal,
                padding: "12px 18px",
                borderRadius: 10,
                backgroundColor: "rgba(255, 184, 0, 0.11)",
                border: `1.5px solid ${HUD_COLORS.amber}`,
                boxShadow: `0 0 18px rgba(255, 184, 0, 0.18)`,
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  padding: "3px 10px",
                  borderRadius: 6,
                  backgroundColor: "rgba(255, 184, 0, 0.2)",
                  fontFamily: HUD_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 800,
                  color: HUD_COLORS.amber,
                  letterSpacing: "0.05em",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                LỖI HAY SAI //
              </span>
              <span
                style={{
                  fontFamily: HUD_FONTS.sans,
                  fontSize: 18,
                  fontWeight: 600,
                  lineHeight: 1.38,
                  color: HUD_COLORS.textPrimary,
                }}
              >
                {common_mistake}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </StageViewport>
  );
};
