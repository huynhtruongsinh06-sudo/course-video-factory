import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { HudPanel, SceneHeader, StageViewport } from "./HudFrame";
import {
  ComparisonCardsProps,
  HUD_COLORS,
  HUD_FONTS,
  getAccentPalette,
} from "./hudTheme";

export const ComparisonCards: React.FC<ComparisonCardsProps> = ({
  eyebrow,
  title,
  accent = "cyan",
  source_slides,
  summaryNote,
  cards,
}) => {
  const frame = useCurrentFrame();
  const visibleCards = cards.slice(0, 4);

  const noteReveal = interpolate(frame, [26, 40], [0, 1], {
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
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 18,
          minHeight: 0,
        }}
      >
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: `repeat(${Math.max(1, visibleCards.length)}, minmax(0, 1fr))`,
            gap: 22,
            minHeight: 0,
          }}
        >
          {visibleCards.map((card, idx) => {
            const start = 8 + idx * 7;
            const reveal = interpolate(frame, [start, start + 14], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            });

            const cardAccent =
              card.accent ?? (idx % 2 === 0 ? "cyan" : "pink");
            const palette = getAccentPalette(cardAccent);

            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  minHeight: 0,
                  opacity: reveal,
                  translate: `0px ${interpolate(reveal, [0, 1], [24, 0])}px`,
                }}
              >
                <HudPanel
                  accent={cardAccent}
                  style={{
                    flex: 1,
                    padding: "24px 26px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 16,
                  }}
                >
                  {/* Top colored bar */}
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 18,
                      right: 18,
                      height: 4,
                      borderRadius: "0 0 4px 4px",
                      backgroundColor: palette.main,
                      boxShadow: `0 0 12px ${palette.glow}`,
                    }}
                  />

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        paddingTop: 4,
                      }}
                    >
                      <h3
                        style={{
                          margin: 0,
                          paddingTop: 2,
                          paddingBottom: 2,
                          fontFamily: HUD_FONTS.sans,
                          fontSize: 28,
                          fontWeight: 800,
                          lineHeight: 1.28,
                          color: HUD_COLORS.textPrimary,
                        }}
                      >
                        {card.title}
                      </h3>
                      {card.badge ? (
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
                            flexShrink: 0,
                          }}
                        >
                          {card.badge}
                        </span>
                      ) : null}
                    </div>

                    {card.metric ? (
                      <div
                        style={{
                          padding: "10px 14px",
                          borderRadius: 8,
                          backgroundColor: HUD_COLORS.bgElevated,
                          border: `1px solid ${palette.border}`,
                          fontFamily: HUD_FONTS.mono,
                          fontSize: 24,
                          fontWeight: 700,
                          color: palette.main,
                          lineHeight: 1.3,
                        }}
                      >
                        {card.metric}
                      </div>
                    ) : null}

                    {/* Bullets */}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        marginTop: 4,
                      }}
                    >
                      {card.bullets.slice(0, 4).map((bullet, bIdx) => {
                        const bStart = start + 8 + bIdx * 5;
                        const bReveal = interpolate(
                          frame,
                          [bStart, bStart + 10],
                          [0, 1],
                          {
                            extrapolateLeft: "clamp",
                            extrapolateRight: "clamp",
                            easing: Easing.bezier(0.16, 1, 0.3, 1),
                          },
                        );

                        return (
                          <div
                            key={bIdx}
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 12,
                              opacity: bReveal,
                              translate: `${interpolate(bReveal, [0, 1], [10, 0])}px 0px`,
                            }}
                          >
                            <div
                              style={{
                                width: 9,
                                height: 9,
                                marginTop: 10,
                                borderRadius: 2,
                                rotate: "45deg",
                                backgroundColor: palette.main,
                                boxShadow: `0 0 8px ${palette.glow}`,
                                flexShrink: 0,
                              }}
                            />
                            <span
                              style={{
                                fontFamily: HUD_FONTS.sans,
                                fontSize: 21,
                                fontWeight: 500,
                                lineHeight: 1.42,
                                color: HUD_COLORS.textSecondary,
                              }}
                            >
                              {bullet}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {card.footer ? (
                    <div
                      style={{
                        paddingTop: 12,
                        borderTop: "1px solid rgba(124, 142, 168, 0.22)",
                        fontFamily: HUD_FONTS.sans,
                        fontSize: 17,
                        fontWeight: 600,
                        lineHeight: 1.38,
                        color: palette.main,
                      }}
                    >
                      {card.footer}
                    </div>
                  ) : null}
                </HudPanel>
              </div>
            );
          })}
        </div>

        {summaryNote ? (
          <div
            style={{
              opacity: noteReveal,
              padding: "12px 22px",
              borderRadius: 10,
              backgroundColor: "rgba(0, 240, 255, 0.08)",
              border: "1px solid rgba(0, 240, 255, 0.28)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontFamily: HUD_FONTS.mono,
                fontSize: 15,
                fontWeight: 800,
                color: HUD_COLORS.cyan,
                letterSpacing: "0.06em",
                flexShrink: 0,
              }}
            >
              TÓM TẮT //
            </span>
            <span
              style={{
                fontFamily: HUD_FONTS.sans,
                fontSize: 20,
                fontWeight: 600,
                lineHeight: 1.38,
                color: HUD_COLORS.textPrimary,
              }}
            >
              {summaryNote}
            </span>
          </div>
        ) : null}
      </div>
    </StageViewport>
  );
};
