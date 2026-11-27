import { loadFont } from "@remotion/google-fonts/BeVietnamPro";

const { fontFamily: beVietnamFont } = loadFont("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
});

export const HUD_COLORS = {
  bgBase: "#050B18",
  bgPanel: "rgba(10, 22, 46, 0.88)",
  bgElevated: "rgba(14, 30, 62, 0.94)",
  grid: "rgba(0, 240, 255, 0.14)",
  border: "rgba(0, 240, 255, 0.22)",
  cyan: "#00F0FF",
  cyanGlow: "rgba(0, 240, 255, 0.35)",
  cyanSoft: "rgba(0, 240, 255, 0.12)",
  pink: "#FF2E93",
  pinkGlow: "rgba(255, 46, 147, 0.35)",
  pinkSoft: "rgba(255, 46, 147, 0.14)",
  emerald: "#00E599",
  emeraldGlow: "rgba(0, 229, 153, 0.32)",
  emeraldSoft: "rgba(0, 229, 153, 0.13)",
  amber: "#FFB800",
  amberGlow: "rgba(255, 184, 0, 0.32)",
  amberSoft: "rgba(255, 184, 0, 0.14)",
  violet: "#9D4EDD",
  textPrimary: "#F8FAFC",
  textSecondary: "#CBD5E1",
  textMuted: "#7C8EA8",
  textCode: "#7DD3FC",
} as const;

export const HUD_FONTS = {
  sans: beVietnamFont,
  mono: '"JetBrains Mono", "Consolas", "Courier New", monospace',
} as const;

export const HUD_SAFE_ZONES = {
  canvasWidth: 1920,
  canvasHeight: 1080,
  marginX: 48,
  contentWidth: 1824,
  headerTop: 24,
  headerHeight: 100,
  stageTop: 140,
  stageHeight: 776,
  subtitleTop: 932,
  subtitleHeight: 120,
} as const;

export type AccentColor = "cyan" | "pink" | "emerald" | "amber";

export type AccentPalette = {
  main: string;
  soft: string;
  border: string;
  glow: string;
};

export const getAccentPalette = (accent: AccentColor = "cyan"): AccentPalette => {
  switch (accent) {
    case "pink":
      return {
        main: HUD_COLORS.pink,
        soft: HUD_COLORS.pinkSoft,
        border: "rgba(255, 46, 147, 0.48)",
        glow: HUD_COLORS.pinkGlow,
      };
    case "emerald":
      return {
        main: HUD_COLORS.emerald,
        soft: HUD_COLORS.emeraldSoft,
        border: "rgba(0, 229, 153, 0.46)",
        glow: HUD_COLORS.emeraldGlow,
      };
    case "amber":
      return {
        main: HUD_COLORS.amber,
        soft: HUD_COLORS.amberSoft,
        border: "rgba(255, 184, 0, 0.48)",
        glow: HUD_COLORS.amberGlow,
      };
    case "cyan":
    default:
      return {
        main: HUD_COLORS.cyan,
        soft: HUD_COLORS.cyanSoft,
        border: "rgba(0, 240, 255, 0.48)",
        glow: HUD_COLORS.cyanGlow,
      };
  }
};

export type StageItem = {
  id: string;
  index: number;
  label: string;
  short_label: string;
};

export type ProcessStep = {
  id?: string;
  stepNumber?: number;
  title: string;
  description: string;
  badge?: string;
  accent?: AccentColor;
};

export type ProcessFlowProps = {
  eyebrow?: string;
  title?: string;
  accent?: AccentColor;
  source_slides?: string;
  layout?: "horizontal" | "grid";
  highlightSentenceMap?: number[];
  activeSentenceIndex?: number;
  steps: ProcessStep[];
};

export type ComparisonCardItem = {
  title: string;
  badge?: string;
  metric?: string;
  accent?: AccentColor;
  bullets: string[];
  footer?: string;
};

export type ComparisonCardsProps = {
  eyebrow?: string;
  title?: string;
  accent?: AccentColor;
  source_slides?: string;
  summaryNote?: string;
  cards: ComparisonCardItem[];
};

export type DataChartDatum = {
  label: string;
  value: number;
  maxValue?: number;
  accent?: AccentColor;
  note?: string;
};

export type ScatterPoint = {
  x: number;
  y: number;
  label?: string;
  group?: string;
  accent?: AccentColor;
};

export type DataChartType = "bar" | "line" | "progress" | "scatter" | "heatmap";

export type DataChartProps = {
  eyebrow?: string;
  title?: string;
  accent?: AccentColor;
  source_slides?: string;
  chartType: DataChartType;
  chartTitle?: string;
  xLabel?: string;
  yLabel?: string;
  unit?: string;
  callout?: string;
  data?: DataChartDatum[];
  points?: ScatterPoint[];
  trendLine?: boolean;
  xRange?: [number, number];
  yRange?: [number, number];
  xCategories?: string[];
  yCategories?: string[];
  matrix?: number[][];
  valueRange?: [number, number];
  showValues?: boolean;
  colorScale?: "cyan-pink" | "cyan" | "diverging";
};

export type FormulaAnnotation = {
  symbol: string;
  label: string;
  description: string;
  accent?: AccentColor;
};

export type FormulaSpotlightProps = {
  eyebrow?: string;
  title?: string;
  accent?: AccentColor;
  source_slides?: string;
  formula: string;
  subtitle?: string;
  isCode?: boolean;
  language?: string;
  annotations: FormulaAnnotation[];
  takeaway?: string;
};

export type TimelineEvent = {
  marker: string;
  title: string;
  description: string;
  tag?: string;
  accent?: AccentColor;
};

export type TimelineTrackProps = {
  eyebrow?: string;
  title?: string;
  accent?: AccentColor;
  source_slides?: string;
  orientation?: "horizontal" | "vertical";
  events: TimelineEvent[];
};

export type WorkedExampleGivenItem = {
  symbol: string;
  label: string;
  value: string;
  unit?: string;
  accent?: AccentColor;
};

export type WorkedExampleStep = {
  stepNumber?: number;
  title: string;
  formula?: string;
  substitution?: string;
  result: string;
  note?: string;
  accent?: AccentColor;
};

export type WorkedExampleProps = {
  eyebrow?: string;
  title?: string;
  accent?: AccentColor;
  source_slides?: string;
  problemTitle?: string;
  problemSummary: string;
  given: WorkedExampleGivenItem[];
  steps: WorkedExampleStep[];
  highlightSentenceMap?: number[];
  activeSentenceIndex?: number;
  finalAnswer?: string;
  common_mistake?: string;
};

export type SlideExplainerPoint = {
  label?: string;
  text: string;
  formula?: string;
  accent?: AccentColor;
};

export type SlideExplainerProps = {
  eyebrow?: string;
  title?: string;
  accent?: AccentColor;
  source_slides?: string;
  slideImage: string;
  pageNumber: number;
  totalPages: number;
  focusTitle?: string;
  points: SlideExplainerPoint[];
  highlightSentenceMap?: number[];
  activeSentenceIndex?: number;
  takeaway?: string;
};

export type NarrationSentenceItem =
  | string
  | {
      text: string;
      tts_text?: string;
    };

export type SceneComponentName =
  | "ProcessFlow"
  | "ComparisonCards"
  | "DataChart"
  | "FormulaSpotlight"
  | "TimelineTrack"
  | "WorkedExample"
  | "SlideExplainer";

export type StoryboardScene = {
  id: string;
  index: number;
  stage_index: number;
  title: string;
  eyebrow: string;
  component: SceneComponentName;
  accent: AccentColor;
  source_slides?: string;
  pause_after_ms: number;
  narration_sentences: NarrationSentenceItem[];
  visual_props: Record<string, unknown>;
};

export type StoryboardData = {
  schema_version: string;
  slug: string;
  mode?: "lecture" | "slide-by-slide" | "summary";
  course_title: string;
  subject: string;
  voice: "vi-VN-NamMinhNeural" | "vi-VN-HoaiMyNeural";
  speech_rate: string;
  fps: number;
  resolution: { width: number; height: number };
  bgm?: { file: string | null; volume: number };
  stages: StageItem[];
  scenes: StoryboardScene[];
};

export type TimingCue = {
  cue_id: string;
  sentence_index: number;
  text: string;
  tts_text?: string;
  scene_start_ms: number;
  scene_end_ms: number;
  global_start_ms: number;
  global_end_ms: number;
  scene_start_frame: number;
  scene_end_frame: number;
  global_start_frame: number;
  global_end_frame: number;
};

export type TimingScene = {
  scene_id: string;
  index: number;
  stage_index: number;
  audio_path: string;
  public_audio_path: string;
  audio_duration_ms: number;
  pause_after_ms: number;
  start_ms: number;
  end_ms: number;
  duration_ms: number;
  start_frame: number;
  end_frame: number;
  duration_frames: number;
  cues: TimingCue[];
};

export type SubtitleCue = {
  cue_id: string;
  scene_id: string;
  text: string;
  start_frame: number;
  end_frame: number;
  start_ms: number;
  end_ms: number;
};

export type TimingsData = {
  schema_version: string;
  slug: string;
  generated_at: string;
  fps: number;
  voice: string;
  speech_rate: string;
  total_duration_ms: number;
  total_frames: number;
  scenes: TimingScene[];
  subtitles: SubtitleCue[];
};
