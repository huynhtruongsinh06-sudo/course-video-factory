import type { CoursePlayerProps } from "../components";

export type CourseRegistryEntry = {
  /** Remotion Composition ID (alphanumeric & hyphens, e.g. "Course-xac-suat") */
  id: string;
  /** Run slug under runs/<slug>/ */
  slug: string;
  /** Course props loaded from runs/<slug>/01_storyboard.json & 02_timings.json */
  props: CoursePlayerProps;
};

/**
 * Dynamic registry of generated courses.
 * 03-motion-coder imports a run's generated course module and registers one entry here
 * so src/Root.tsx stays clean across arbitrary numbers of courses.
 */
export const COURSE_REGISTRY: CourseRegistryEntry[] = [];
