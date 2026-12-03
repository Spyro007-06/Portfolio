import { SCENES } from './sceneConfig';
import type { ProgressRange, SceneDefinition } from './types';

/** Clamp any scroll-derived value to the normalized experience interval. */
export function clampProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(1, Math.max(0, progress));
}

/** Convert global experience progress into a scene-local value in [0, 1]. */
export function getSceneProgress(
  progress: number,
  scene: Pick<SceneDefinition, 'progress'>,
): number {
  const value = clampProgress(progress);
  const span = scene.progress.end - scene.progress.start;

  if (span <= 0) return value >= scene.progress.end ? 1 : 0;
  return clampProgress((value - scene.progress.start) / span);
}

/**
 * Where a scene's HTML section actually sits, as normalized page progress: it starts when the section's top
 * reaches the viewport top and ends when its bottom reaches the viewport bottom. Falls back to the configured
 * range when the section is missing. Call after ScrollTrigger refreshes, since pin spacing changes the layout.
 */
export function measureSceneRange(
  scene: Pick<SceneDefinition, 'sectionId' | 'progress'>,
  maxScroll: number,
  viewportHeight: number,
): ProgressRange {
  const section = document.getElementById(scene.sectionId);
  if (!section || maxScroll <= 0) return scene.progress;
  const top = section.getBoundingClientRect().top + window.scrollY;
  const start = clampProgress(top / maxScroll);
  const end = clampProgress((top + section.offsetHeight - viewportHeight) / maxScroll);
  return { start, end: Math.max(start, end) };
}

/** Resolve the scene that owns a normalized progress value. */
export function getActiveScene(progress: number): SceneDefinition {
  const value = clampProgress(progress);
  const lastIndex = SCENES.length - 1;

  return (
    SCENES.find((scene, index) => {
      const isLast = index === lastIndex;
      return value >= scene.progress.start &&
        (value < scene.progress.end || (isLast && value <= scene.progress.end));
    }) ?? SCENES[lastIndex]
  );
}

/** Linear interpolation for scalar camera/material parameters. */
export function lerp(from: number, to: number, progress: number): number {
  return from + (to - from) * clampProgress(progress);
}

/** Smoothstep easing for values driven directly by normalized scroll progress. */
export function smoothstep(progress: number): number {
  const value = clampProgress(progress);
  return value * value * (3 - 2 * value);
}
