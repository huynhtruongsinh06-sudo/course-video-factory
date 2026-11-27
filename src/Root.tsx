import React from "react";
import { CalculateMetadataFunction, Composition, Folder } from "remotion";
import { CoursePlayer, CoursePlayerProps } from "./components";
import { HudShowcase } from "./courses/HudShowcase";
import { COURSE_REGISTRY } from "./courses/registry";

const calculateCourseMetadata: CalculateMetadataFunction<CoursePlayerProps> = ({
  props,
}) => {
  return {
    durationInFrames: Math.max(1, props.timings.total_frames),
    fps: props.timings.fps || 30,
    width: props.storyboard.resolution?.width || 1920,
    height: props.storyboard.resolution?.height || 1080,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Showcase">
        <Composition
          id="HudShowcase"
          component={HudShowcase}
          durationInFrames={720}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>

      <Folder name="Factory">
        <Composition
          id="CourseVideo"
          component={CoursePlayer}
          durationInFrames={90}
          fps={30}
          width={1920}
          height={1080}
          calculateMetadata={calculateCourseMetadata}
          defaultProps={{
            muteAudio: true,
            storyboard: {
              schema_version: "1.0",
              slug: "template",
              course_title: "Mẫu bài giảng HUD",
              subject: "Đa môn học",
              voice: "vi-VN-NamMinhNeural",
              speech_rate: "+0%",
              fps: 30,
              resolution: { width: 1920, height: 1080 },
              bgm: { file: null, volume: 0.12 },
              stages: [
                { id: "stage-01", index: 0, label: "Khởi động", short_label: "Khởi động" },
                { id: "stage-02", index: 1, label: "Khái niệm", short_label: "Khái niệm" },
                { id: "stage-03", index: 2, label: "Phân tích", short_label: "Phân tích" },
                { id: "stage-04", index: 3, label: "Tổng kết", short_label: "Tổng kết" },
              ],
              scenes: [
                {
                  id: "scene-01",
                  index: 0,
                  stage_index: 0,
                  title: "Khung bài giảng động CourseVideo",
                  eyebrow: "COURSE VIDEO FACTORY",
                  component: "FormulaSpotlight",
                  accent: "cyan",
                  pause_after_ms: 450,
                  narration_sentences: [
                    "Truyền file props JSON vào composition CourseVideo để render bất kỳ bài giảng nào.",
                  ],
                  visual_props: {
                    formula: "CourseVideo --props=runs/<slug>/render_props.json",
                    subtitle: "Tự động tính số frame và đồng bộ phụ đề theo 02_timings.json",
                    isCode: true,
                    language: "CLI",
                    annotations: [],
                  },
                },
              ],
            },
            timings: {
              schema_version: "1.0",
              slug: "template",
              generated_at: "2026-11-26T00:00:00+07:00",
              fps: 30,
              voice: "vi-VN-NamMinhNeural",
              speech_rate: "+0%",
              total_duration_ms: 3000,
              total_frames: 90,
              scenes: [
                {
                  scene_id: "scene-01",
                  index: 0,
                  stage_index: 0,
                  audio_path: "",
                  public_audio_path: "",
                  audio_duration_ms: 3000,
                  pause_after_ms: 0,
                  start_ms: 0,
                  end_ms: 3000,
                  duration_ms: 3000,
                  start_frame: 0,
                  end_frame: 90,
                  duration_frames: 90,
                  cues: [
                    {
                      cue_id: "scene-01-c01",
                      sentence_index: 0,
                      text: "Truyền file props JSON vào composition CourseVideo để render bất kỳ bài giảng nào.",
                      scene_start_ms: 0,
                      scene_end_ms: 3000,
                      global_start_ms: 0,
                      global_end_ms: 3000,
                      scene_start_frame: 0,
                      scene_end_frame: 90,
                      global_start_frame: 0,
                      global_end_frame: 90,
                    },
                  ],
                },
              ],
              subtitles: [
                {
                  cue_id: "scene-01-c01",
                  scene_id: "scene-01",
                  text: "Truyền file props JSON vào composition CourseVideo để render bất kỳ bài giảng nào.",
                  start_frame: 0,
                  end_frame: 90,
                  start_ms: 0,
                  end_ms: 3000,
                },
              ],
            },
          }}
        />
      </Folder>

      {COURSE_REGISTRY.length > 0 ? (
        <Folder name="Courses">
          {COURSE_REGISTRY.map((entry) => (
            <Composition
              key={entry.id}
              id={entry.id}
              component={CoursePlayer}
              durationInFrames={Math.max(1, entry.props.timings.total_frames)}
              fps={entry.props.timings.fps || 30}
              width={entry.props.storyboard.resolution?.width || 1920}
              height={entry.props.storyboard.resolution?.height || 1080}
              calculateMetadata={calculateCourseMetadata}
              defaultProps={entry.props}
            />
          ))}
        </Folder>
      ) : null}
    </>
  );
};
