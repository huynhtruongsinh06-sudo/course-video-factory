import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, staticFile, useCurrentFrame } from "remotion";
import { ComparisonCards } from "./ComparisonCards";
import { DataChart } from "./DataChart";
import { FormulaSpotlight } from "./FormulaSpotlight";
import { HudFrame } from "./HudFrame";
import { ProcessFlow } from "./ProcessFlow";
import { ProgressHeader } from "./ProgressHeader";
import { SlideExplainer } from "./SlideExplainer";
import { SubtitleBar } from "./SubtitleBar";
import { TimelineTrack } from "./TimelineTrack";
import { WorkedExample } from "./WorkedExample";
import {
  ComparisonCardsProps,
  DataChartProps,
  FormulaSpotlightProps,
  ProcessFlowProps,
  SlideExplainerProps,
  StoryboardData,
  StoryboardScene,
  TimelineTrackProps,
  TimingScene,
  TimingsData,
  WorkedExampleProps,
} from "./hudTheme";

export type CoursePlayerProps = {
  storyboard: StoryboardData;
  timings: TimingsData;
  muteAudio?: boolean;
};

const SceneRenderer: React.FC<{
  scene: StoryboardScene;
  timing: TimingScene;
}> = ({ scene, timing }) => {
  const frame = useCurrentFrame();

  const activeCue = timing.cues.find(
    (cue) => frame >= cue.scene_start_frame && frame < cue.scene_end_frame,
  );
  const activeSentenceIndex = activeCue?.sentence_index;

  const baseProps = {
    eyebrow: scene.eyebrow,
    title: scene.title,
    accent: scene.accent,
    source_slides: scene.source_slides,
  };

  switch (scene.component) {
    case "ProcessFlow":
      return (
        <ProcessFlow
          {...(scene.visual_props as Omit<ProcessFlowProps, "eyebrow" | "title" | "accent">)}
          {...baseProps}
          activeSentenceIndex={activeSentenceIndex}
        />
      );
    case "ComparisonCards":
      return (
        <ComparisonCards
          {...(scene.visual_props as Omit<ComparisonCardsProps, "eyebrow" | "title" | "accent">)}
          {...baseProps}
        />
      );
    case "DataChart":
      return (
        <DataChart
          {...(scene.visual_props as Omit<DataChartProps, "eyebrow" | "title" | "accent">)}
          {...baseProps}
        />
      );
    case "FormulaSpotlight":
      return (
        <FormulaSpotlight
          {...(scene.visual_props as Omit<FormulaSpotlightProps, "eyebrow" | "title" | "accent">)}
          {...baseProps}
        />
      );
    case "TimelineTrack":
      return (
        <TimelineTrack
          {...(scene.visual_props as Omit<TimelineTrackProps, "eyebrow" | "title" | "accent">)}
          {...baseProps}
        />
      );
    case "WorkedExample":
      return (
        <WorkedExample
          {...(scene.visual_props as Omit<WorkedExampleProps, "eyebrow" | "title" | "accent">)}
          {...baseProps}
          activeSentenceIndex={activeSentenceIndex}
        />
      );
    case "SlideExplainer":
      return (
        <SlideExplainer
          {...(scene.visual_props as Omit<SlideExplainerProps, "eyebrow" | "title" | "accent">)}
          {...baseProps}
          activeSentenceIndex={activeSentenceIndex}
        />
      );
  }
};

export const CoursePlayer: React.FC<CoursePlayerProps> = ({
  storyboard,
  timings,
  muteAudio = false,
}) => {
  const frame = useCurrentFrame();

  const activeTiming =
    timings.scenes.find(
      (s) => frame >= s.start_frame && frame < s.end_frame,
    ) ?? timings.scenes[timings.scenes.length - 1];

  const activeStageIndex = activeTiming ? activeTiming.stage_index : 0;
  const stageScenes = timings.scenes.filter(
    (s) => s.stage_index === activeStageIndex,
  );

  let stageProgress = 0;
  if (stageScenes.length > 0) {
    const stageStart = stageScenes[0].start_frame;
    const stageEnd = stageScenes[stageScenes.length - 1].end_frame;
    const span = Math.max(1, stageEnd - stageStart);
    stageProgress = Math.max(0, Math.min(1, (frame - stageStart) / span));
  }

  return (
    <HudFrame>
      <ProgressHeader
        courseTitle={storyboard.course_title}
        subject={storyboard.subject}
        stages={storyboard.stages}
        activeStageIndex={activeStageIndex}
        stageProgress={stageProgress}
      />

      {!muteAudio && storyboard.bgm?.file ? (
        <Audio
          src={staticFile(storyboard.bgm.file)}
          volume={storyboard.bgm.volume ?? 0.12}
          loop
        />
      ) : null}

      {timings.scenes.map((timing) => {
        const scene =
          storyboard.scenes.find((s) => s.id === timing.scene_id) ??
          storyboard.scenes[timing.index];
        if (!scene) {
          return null;
        }
        return (
          <Sequence
            key={timing.scene_id}
            from={timing.start_frame}
            durationInFrames={timing.duration_frames}
          >
            <SceneRenderer scene={scene} timing={timing} />
            {!muteAudio && timing.public_audio_path ? (
              <Audio src={staticFile(timing.public_audio_path)} />
            ) : null}
          </Sequence>
        );
      })}

      <SubtitleBar subtitles={timings.subtitles} />
    </HudFrame>
  );
};
