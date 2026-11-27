import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { HudPanel, SceneHeader, StageViewport } from "./HudFrame";
import {
  FormulaSpotlightProps,
  HUD_COLORS,
  HUD_FONTS,
  getAccentPalette,
} from "./hudTheme";

export const FormulaSpotlight: React.FC<FormulaSpotlightProps> = ({
  eyebrow,
  title,
  accent = "cyan",
  source_slides,
  formula,
  subtitle,
  isCode = false,
  language,
  annotations,
  takeaway,
}) => {
  const frame = useCurrentFrame();
  const palette = getAccentPalette(accent);

  const heroReveal = interpolate(frame, [6, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const takeawayReveal = interpolate(frame, [28, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const formulaFontSize = isCode
    ? 25
    : formula.length > 52
      ? 36
      : formula.length > 32
        ? 44
        : 54;

  const visibleAnnotations = annotations.slice(0, 4);
  const cols = visibleAnnotations.length >= 4 ? 2 : Math.max(1, visibleAnnotations.length);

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
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        {/* Central Hero Formula / Code Box */}
        <div
          style={{
            opacity: heroReveal,
            scale: interpolate(heroReveal, [0, 1], [0.96, 1]),
          }}
        >
          <HudPanel
            accent={accent}
            style={{
              padding: isCode ? "22px 32px" : "28px 38px",
              backgroundColor: HUD_COLORS.bgElevated,
              boxShadow: `0 0 36px ${palette.glow}, inset 0 0 28px ${palette.soft}`,
              display: "flex",
              flexDirection: "column",
              alignItems: isCode ? "stretch" : "center",
              justifyContent: "center",
              gap: 10,
            }}
          >
            {language ? (
              <div
                style={{
                  alignSelf: "flex-start",
                  padding: "3px 10px",
                  borderRadius: 6,
                  backgroundColor: palette.soft,
                  border: `1px solid ${palette.border}`,
                  fontFamily: HUD_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: palette.main,
                }}
              >
                {language}
              </div>
            ) : null}

            {isCode ? (
              <pre
                style={{
                  margin: 0,
                  fontFamily: HUD_FONTS.mono,
                  fontSize: formulaFontSize,
                  lineHeight: 1.45,
                  color: HUD_COLORS.textCode,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {formula}
              </pre>
            ) : (
              <div
                style={{
                  fontFamily: HUD_FONTS.mono,
                  fontSize: formulaFontSize,
                  fontWeight: 700,
                  lineHeight: 1.35,
                  color: HUD_COLORS.textPrimary,
                  textAlign: "center",
                  textShadow: `0 0 18px ${palette.glow}`,
                  paddingTop: 4,
                  paddingBottom: 4,
                }}
              >
                {formula}
              </div>
            )}

            {subtitle ? (
              <div
                style={{
                  fontFamily: HUD_FONTS.sans,
                  fontSize: 21,
                  fontWeight: 500,
                  lineHeight: 1.38,
                  color: HUD_COLORS.textSecondary,
                  textAlign: isCode ? "left" : "center",
                }}
              >
                {subtitle}
              </div>
            ) : null}
          </HudPanel>
        </div>

        {/* Variable Annotations Grid */}
        {visibleAnnotations.length > 0 ? (
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gap: 18,
              alignContent: "center",
              minHeight: 0,
            }}
          >
            {visibleAnnotations.map((ann, idx) => {
              const start = 14 + idx * 6;
              const reveal = interpolate(frame, [start, start + 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              });
              const annAccent =
                ann.accent ?? (idx % 2 === 0 ? "cyan" : "pink");
              const annPalette = getAccentPalette(annAccent);

              return (
                <div
                  key={idx}
                  style={{
                    opacity: reveal,
                    translate: `0px ${interpolate(reveal, [0, 1], [16, 0])}px`,
                  }}
                >
                  <HudPanel
                    accent={annAccent}
                    showCorners={false}
                    style={{
                      padding: "18px 22px",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <span
                        style={{
                          padding: "4px 12px",
                          borderRadius: 8,
                          backgroundColor: annPalette.soft,
                          border: `1px solid ${annPalette.main}`,
                          fontFamily: HUD_FONTS.mono,
                          fontSize: 20,
                          fontWeight: 800,
                          color: annPalette.main,
                          flexShrink: 0,
                        }}
                      >
                        {ann.symbol}
                      </span>
                      <span
                        style={{
                          fontFamily: HUD_FONTS.sans,
                          fontSize: 21,
                          fontWeight: 700,
                          lineHeight: 1.3,
                          color: HUD_COLORS.textPrimary,
                        }}
                      >
                        {ann.label}
                      </span>
                    </div>
                    <div
                      style={{
                        fontFamily: HUD_FONTS.sans,
                        fontSize: 19,
                        fontWeight: 400,
                        lineHeight: 1.4,
                        color: HUD_COLORS.textSecondary,
                      }}
                    >
                      {ann.description}
                    </div>
                  </HudPanel>
                </div>
              );
            })}
          </div>
        ) : null}

        {takeaway ? (
          <div
            style={{
              opacity: takeawayReveal,
              padding: "12px 22px",
              borderRadius: 10,
              backgroundColor: "rgba(255, 46, 147, 0.1)",
              border: "1px solid rgba(255, 46, 147, 0.38)",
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
                color: HUD_COLORS.pink,
                letterSpacing: "0.06em",
                flexShrink: 0,
              }}
            >
              GHI NHỚ //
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
              {takeaway}
            </span>
          </div>
        ) : null}
      </div>
    </StageViewport>
  );
};
