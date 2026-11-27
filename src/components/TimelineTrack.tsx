import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { HudPanel, SceneHeader, StageViewport } from "./HudFrame";
import {
  HUD_COLORS,
  HUD_FONTS,
  TimelineTrackProps,
  getAccentPalette,
} from "./hudTheme";

export const TimelineTrack: React.FC<TimelineTrackProps> = ({
  eyebrow,
  title,
  accent = "cyan",
  source_slides,
  orientation = "horizontal",
  events,
}) => {
  const frame = useCurrentFrame();
  const visibleEvents = events.slice(0, 5);

  const railReveal = interpolate(frame, [6, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  if (orientation === "vertical") {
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
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            paddingLeft: 52,
            minHeight: 0,
          }}
        >
          {/* Vertical glowing rail */}
          <div
            style={{
              position: "absolute",
              left: 20,
              top: 24,
              bottom: 24,
              width: 4,
              borderRadius: 2,
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: "100%",
                height: `${Math.round(railReveal * 100)}%`,
                background: `linear-gradient(180deg, ${HUD_COLORS.cyan}, ${HUD_COLORS.pink})`,
              }}
            />
          </div>

          {visibleEvents.map((ev, idx) => {
            const evAccent = ev.accent ?? (idx % 2 === 0 ? "cyan" : "pink");
            const palette = getAccentPalette(evAccent);
            const reveal = interpolate(frame, [10 + idx * 6, 22 + idx * 6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            });

            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  opacity: reveal,
                  translate: `${interpolate(reveal, [0, 1], [18, 0])}px 0px`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: -40,
                    top: "50%",
                    marginTop: -9,
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    backgroundColor: palette.main,
                    border: `3px solid ${HUD_COLORS.bgBase}`,
                    boxShadow: `0 0 12px ${palette.glow}`,
                  }}
                />
                <HudPanel
                  accent={evAccent}
                  showCorners={false}
                  style={{
                    padding: "16px 24px",
                    display: "flex",
                    alignItems: "center",
                    gap: 20,
                  }}
                >
                  <span
                    style={{
                      padding: "6px 14px",
                      borderRadius: 8,
                      backgroundColor: palette.soft,
                      border: `1px solid ${palette.main}`,
                      fontFamily: HUD_FONTS.mono,
                      fontSize: 18,
                      fontWeight: 800,
                      color: palette.main,
                      flexShrink: 0,
                    }}
                  >
                    {ev.marker}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontFamily: HUD_FONTS.sans,
                        fontSize: 22,
                        fontWeight: 700,
                        color: HUD_COLORS.textPrimary,
                        lineHeight: 1.3,
                      }}
                    >
                      {ev.title}
                    </div>
                    <div
                      style={{
                        fontFamily: HUD_FONTS.sans,
                        fontSize: 18,
                        color: HUD_COLORS.textSecondary,
                        lineHeight: 1.38,
                      }}
                    >
                      {ev.description}
                    </div>
                  </div>
                </HudPanel>
              </div>
            );
          })}
        </div>
      </StageViewport>
    );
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
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 34,
          minHeight: 0,
        }}
      >
        {/* Horizontal Timeline Rail & Milestone Nodes */}
        <div
          style={{
            position: "relative",
            paddingTop: 18,
            paddingBottom: 18,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 48,
              right: 48,
              top: "50%",
              marginTop: -2,
              height: 4,
              borderRadius: 2,
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${Math.round(railReveal * 100)}%`,
                background: `linear-gradient(90deg, ${HUD_COLORS.cyan}, ${HUD_COLORS.pink})`,
                boxShadow: `0 0 12px ${HUD_COLORS.cyanGlow}`,
              }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${Math.max(1, visibleEvents.length)}, minmax(0, 1fr))`,
              gap: 18,
              position: "relative",
            }}
          >
            {visibleEvents.map((ev, idx) => {
              const evAccent = ev.accent ?? (idx % 2 === 0 ? "cyan" : "pink");
              const palette = getAccentPalette(evAccent);
              const reveal = interpolate(frame, [8 + idx * 6, 20 + idx * 6], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              });

              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 10,
                    opacity: reveal,
                    scale: interpolate(reveal, [0, 1], [0.8, 1]),
                  }}
                >
                  <div
                    style={{
                      padding: "8px 18px",
                      borderRadius: 999,
                      backgroundColor: HUD_COLORS.bgElevated,
                      border: `2px solid ${palette.main}`,
                      boxShadow: `0 0 16px ${palette.glow}`,
                      fontFamily: HUD_FONTS.mono,
                      fontSize: 20,
                      fontWeight: 800,
                      color: palette.main,
                      lineHeight: 1.25,
                    }}
                  >
                    {ev.marker}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Event Detail Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${Math.max(1, visibleEvents.length)}, minmax(0, 1fr))`,
            gap: 18,
            alignItems: "stretch",
          }}
        >
          {visibleEvents.map((ev, idx) => {
            const evAccent = ev.accent ?? (idx % 2 === 0 ? "cyan" : "pink");
            const palette = getAccentPalette(evAccent);
            const reveal = interpolate(frame, [12 + idx * 6, 26 + idx * 6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            });

            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  opacity: reveal,
                  translate: `0px ${interpolate(reveal, [0, 1], [22, 0])}px`,
                }}
              >
                <HudPanel
                  accent={evAccent}
                  style={{
                    flex: 1,
                    padding: "22px 20px",
                    minHeight: 300,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    {ev.tag ? (
                      <span
                        style={{
                          alignSelf: "flex-start",
                          padding: "4px 12px",
                          borderRadius: 999,
                          backgroundColor: palette.soft,
                          border: `1px solid ${palette.border}`,
                          fontFamily: HUD_FONTS.sans,
                          fontSize: 14,
                          fontWeight: 700,
                          color: palette.main,
                          lineHeight: 1.35,
                        }}
                      >
                        {ev.tag}
                      </span>
                    ) : null}

                    <h3
                      style={{
                        margin: 0,
                        paddingTop: 2,
                        paddingBottom: 2,
                        fontFamily: HUD_FONTS.sans,
                        fontSize: 24,
                        fontWeight: 700,
                        lineHeight: 1.3,
                        color: HUD_COLORS.textPrimary,
                      }}
                    >
                      {ev.title}
                    </h3>

                    <p
                      style={{
                        margin: 0,
                        fontFamily: HUD_FONTS.sans,
                        fontSize: 19,
                        fontWeight: 400,
                        lineHeight: 1.44,
                        color: HUD_COLORS.textSecondary,
                      }}
                    >
                      {ev.description}
                    </p>
                  </div>

                  <div
                    style={{
                      height: 3,
                      width: "100%",
                      borderRadius: 2,
                      background: `linear-gradient(90deg, ${palette.main}, transparent)`,
                    }}
                  />
                </HudPanel>
              </div>
            );
          })}
        </div>
      </div>
    </StageViewport>
  );
};
