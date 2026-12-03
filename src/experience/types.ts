/** Shared contracts for the AETHER world and its scroll-driven scene director. */

export type SceneId =
  | 'awakening'
  | 'identity'
  | 'arsenal'
  | 'expeditions'
  | 'chronicles'
  | 'ascension';

export type Vec3 = readonly [x: number, y: number, z: number];

export interface CameraPose {
  /** Camera position in world space. */
  position: Vec3;
  /** World-space point the camera looks toward. */
  target: Vec3;
  /** Perspective camera field of view, in degrees. */
  fov: number;
}

export interface ProgressRange {
  /** Inclusive normalized start, from 0 to 1. */
  start: number;
  /** Exclusive normalized end, except for the final scene. */
  end: number;
}

export interface SceneDensity {
  /** Approximate count of visually prominent foreground structures. */
  foreground: number;
  /** Approximate count of midground architectural elements. */
  midground: number;
  /** Approximate count of distant silhouettes. */
  background: number;
  /** Target count budget, not a guaranteed particle count. */
  particles: number;
}

export interface ScenePalette {
  background: string;
  primary: string;
  accent: string;
  atmosphere: string;
}

export interface SceneDefinition {
  id: SceneId;
  order: number;
  label: string;
  sectionId: string;
  progress: ProgressRange;
  camera: {
    enter: CameraPose;
    exit: CameraPose;
  };
  palette: ScenePalette;
  density: SceneDensity;
}
