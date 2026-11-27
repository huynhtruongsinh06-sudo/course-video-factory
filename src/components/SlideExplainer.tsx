import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { HudPanel, SceneHeader, StageViewport } from "./HudFrame";
import {
  HUD_COLORS,
  HUD_FONTS,
  SlideExplainerProps,
  getAccentPalette,
} from "./hudTheme";

export const SlideExplainer: React.FC<SlideExplainerProps> = ({
  eyebrow,
  title,
  accent = "cyan",
  source_slides,
  slideImage,
  pageNumber,
  totalPages,
  focusTitle = "GIẢI THÍCH TRỌNG TÂM SLIDE",
  points,
  highlightSentenceMap,
  activeSentenceIndex,
  takeaway,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const mainPalette = getAccentPalette(accent);

  const leftReveal = interpolate(frame, [4, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const pointCount = Math.max(1, points.length);
  let activePointIdx = pointCount - 1;
  if (
    typeof activeSentenceIndex === "number" &&
    highlightSentenceMap &&
    activeSentenceIndex < highlightSentenceMap.length
  ) {
    activePointIdx = highlightSentenceMap[activeSentenceIndex];
  } else if (frame >= 16) {
    const prog = interpolate(
      frame,
      [16, Math.max(24, durationInFrames - 16)],
      [0, pointCount - 0.01],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      },
    );
    activePointIdx = Math.floor(prog);
  }

  const takeawayReveal = interpolate(
    frame,
    [Math.max(22, durationInFrames * 0.5), Math.max(34, durationInFrames * 0.5 + 14)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    },
  );

  const slideBadgeText = `SLIDE ${pageNumber} / ${totalPages}`;
  const headerSlideText = source_slides ?? `${pageNumber} / ${totalPages}`;
  const isCompact = points.length >= 4;

  return (
    <StageViewport>
      <SceneHeader
        eyebrow={eyebrow}
        title={title}
        accent={accent}
        sourceSlides={headerSlideText}
      />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "grid",
          gridTemplateColumns: "56fr 44fr",
          gap: 22,
        }}
      >
        {/* Left Column (~56%): Original Slide PNG in Neon HUD Frame */}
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
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
              minHeight: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                paddingBottom: 6,
                borderBottom: `1px solid ${mainPalette.border}`,
                flexShrink: 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: mainPalette.main,
                    boxShadow: `0 0 8px ${mainPalette.main}`,
                  }}
                />
                <span
                  style={{
                    fontFamily: HUD_FONTS.mono,
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    color: HUD_COLORS.textSecondary,
                  }}
                >
                  SLIDE BÀI GIẢNG GỐC
                </span>
              </div>
              <span
                style={{
                  padding: "3px 12px",
                  borderRadius: 999,
                  backgroundColor: mainPalette.soft,
                  border: `1px solid ${mainPalette.main}`,
                  fontFamily: HUD_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 800,
                  color: mainPalette.main,
                }}
              >
                {slideBadgeText}
              </span>
            </div>

            <div
              style={{
                flex: 1,
                minHeight: 0,
                backgroundColor: "rgba(3, 8, 18, 0.9)",
                borderRadius: 8,
                border: "1px solid rgba(0, 240, 255, 0.16)",
                padding: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxSizing: "border-box",
              }}
            >
              <Img
                src={staticFile(slideImage)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  borderRadius: 4,
                }}
              />
            </div>
          </HudPanel>
        </div>

        {/* Right Column (~44%): Sequential Vietnamese Explanations & Formula Highlights */}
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
              padding: "8px 14px",
              borderRadius: 8,
              backgroundColor: mainPalette.soft,
              border: `1px solid ${mainPalette.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontFamily: HUD_FONTS.mono,
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: "0.08em",
                color: mainPalette.main,
                textTransform: "uppercase",
              }}
            >
              {focusTitle}
            </span>
          </div>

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
            {points.slice(0, 4).map((pt, idx) => {
              const ptAccent = pt.accent ?? (idx % 2 === 0 ? "cyan" : "pink");
              const p = getAccentPalette(ptAccent);
              const start = 8 + idx * 8;
              const reveal = interpolate(frame, [start, start + 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              });
              const isActive = idx === activePointIdx;
              const isFuture = idx > activePointIdx;
              const focusOpacity = isFuture ? 0.44 : isActive ? 1 : 0.88;

              return (
                <div
                  key={idx}
                  style={{
                    opacity: reveal * focusOpacity,
                    translate: `0px ${interpolate(reveal, [0, 1], [14, 0])}px`,
                  }}
                >
                  <HudPanel
                    accent={ptAccent}
                    showCorners={isActive}
                    style={{
                      padding: isCompact ? "12px 16px" : "15px 18px",
                      backgroundColor: isActive
                        ? HUD_COLORS.bgElevated
                        : HUD_COLORS.bgPanel,
                      border: `1.5px solid ${isActive ? p.main : p.border}`,
                      boxShadow: isActive
                        ? `0 0 22px ${p.glow}, inset 0 0 16px ${p.soft}`
                        : "0 8px 20px rgba(0, 0, 0, 0.34)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 12,
                      }}
                    >
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 7,
                          backgroundColor: isActive ? p.main : p.soft,
                          border: `1px solid ${p.main}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: HUD_FONTS.mono,
                          fontSize: 14,
                          fontWeight: 800,
                          color: isActive ? HUD_COLORS.bgBase : p.main,
                          flexShrink: 0,
                          marginTop: 2,
                        }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div
                        style={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          gap: 4,
                        }}
                      >
                        {pt.label ? (
                          <span
                            style={{
                              fontFamily: HUD_FONTS.sans,
                              fontSize: 16,
                              fontWeight: 800,
                              color: p.main,
                              lineHeight: 1.28,
                            }}
                          >
                            {pt.label}
                          </span>
                        ) : null}
                        <span
                          style={{
                            fontFamily: HUD_FONTS.sans,
                            fontSize: isCompact ? 18 : 19,
                            fontWeight: 500,
                            lineHeight: 1.4,
                            color: HUD_COLORS.textPrimary,
                          }}
                        >
                          {pt.text}
                        </span>
                      </div>
                    </div>

                    {pt.formula ? (
                      <div
                        style={{
                          padding: "7px 12px",
                          borderRadius: 7,
                          backgroundColor: "rgba(5, 11, 24, 0.78)",
                          border: "1px solid rgba(0, 240, 255, 0.16)",
                          fontFamily: HUD_FONTS.mono,
                          fontSize: isCompact ? 15 : 16,
                          fontWeight: 700,
                          color: HUD_COLORS.textCode,
                          lineHeight: 1.35,
                        }}
                      >
                        {pt.formula}
                      </div>
                    ) : null}
                  </HudPanel>
                </div>
              );
            })}
          </div>

          {takeaway ? (
            <div
              style={{
                opacity: takeawayReveal,
                padding: "11px 16px",
                borderRadius: 10,
                backgroundColor: "rgba(0, 229, 153, 0.1)",
                border: `1.5px solid ${HUD_COLORS.emerald}`,
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontFamily: HUD_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 800,
                  color: HUD_COLORS.emerald,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                CHỐT Ý //
              </span>
              <span
                style={{
                  fontFamily: HUD_FONTS.sans,
                  fontSize: 18,
                  fontWeight: 600,
                  lineHeight: 1.36,
                  color: HUD_COLORS.textPrimary,
                }}
              >
                {takeaway}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </StageViewport>
  );
};
