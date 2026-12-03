import type { SceneDefinition, SceneId } from './types';

/**
 * Initial blocking for the six-scene narrative.
 *
 * Camera coordinates and density values are art-direction starting points.
 * They must be calibrated against real geometry and device profiling during
 * the Awakening scene implementation.
 *
 * `progress` ranges are fallbacks only: at runtime each scene's range is
 * measured from its `sectionId` element (see measureSceneRange).
 */
export const SCENES = [
  {
    id: 'awakening',
    order: 0,
    label: 'The Awakening',
    sectionId: 'home',
    progress: { start: 0, end: 0.16 },
    camera: {
      enter: { position: [0, 5.5, 22], target: [0, 2, 0], fov: 42 },
      exit: { position: [0, 4, 13], target: [0, 2.5, -4], fov: 38 },
    },
    palette: {
      background: '#101821',
      primary: '#D7B77A',
      accent: '#A8C3D0',
      atmosphere: '#657B8A',
    },
    density: { foreground: 4, midground: 12, background: 24, particles: 700 },
  },
  {
    id: 'identity',
    order: 1,
    label: 'The Identity',
    sectionId: 'about',
    progress: { start: 0.16, end: 0.31 },
    camera: {
      enter: { position: [0, 3.5, 15], target: [0, 2.5, 0], fov: 40 },
      exit: { position: [2, 4, 9], target: [0, 2, -3], fov: 37 },
    },
    palette: {
      background: '#211D19',
      primary: '#D7D1C4',
      accent: '#B96C42',
      atmosphere: '#8B7660',
    },
    density: { foreground: 5, midground: 10, background: 18, particles: 260 },
  },
  {
    id: 'arsenal',
    order: 2,
    label: 'The Arsenal',
    sectionId: 'skills',
    progress: { start: 0.31, end: 0.48 },
    camera: {
      enter: { position: [0, 5, 17], target: [0, 2, 0], fov: 43 },
      exit: { position: [-3, 5, 11], target: [0, 2, -4], fov: 39 },
    },
    palette: {
      background: '#101B25',
      primary: '#A8C3D0',
      accent: '#D7B77A',
      atmosphere: '#45677A',
    },
    density: { foreground: 5, midground: 14, background: 22, particles: 900 },
  },
  {
    id: 'expeditions',
    order: 3,
    label: 'The Expeditions',
    sectionId: 'projects',
    progress: { start: 0.48, end: 0.69 },
    camera: {
      enter: { position: [0, 8, 24], target: [0, 3, 0], fov: 46 },
      exit: { position: [5, 6, 12], target: [0, 2, -8], fov: 40 },
    },
    palette: {
      background: '#241B18',
      primary: '#B96C42',
      accent: '#D7B77A',
      atmosphere: '#78604C',
    },
    density: { foreground: 4, midground: 15, background: 28, particles: 420 },
  },
  {
    id: 'chronicles',
    order: 4,
    label: 'The Chronicles',
    sectionId: 'journey',
    progress: { start: 0.69, end: 0.85 },
    camera: {
      enter: { position: [0, 4, 19], target: [0, 3, 0], fov: 41 },
      exit: { position: [0, 9, 12], target: [0, 5, -5], fov: 36 },
    },
    palette: {
      background: '#191B27',
      primary: '#D7B77A',
      accent: '#6F7897',
      atmosphere: '#62657D',
    },
    density: { foreground: 6, midground: 16, background: 26, particles: 320 },
  },
  {
    id: 'ascension',
    order: 5,
    label: 'The Ascension',
    sectionId: 'contact',
    progress: { start: 0.85, end: 1 },
    camera: {
      enter: { position: [0, 7, 18], target: [0, 4, 0], fov: 40 },
      exit: { position: [0, 16, 5], target: [0, 18, -10], fov: 34 },
    },
    palette: {
      background: '#E7E1D3',
      primary: '#F0E9D9',
      accent: '#D7B77A',
      atmosphere: '#A8C3D0',
    },
    density: { foreground: 3, midground: 9, background: 20, particles: 180 },
  },
] as const satisfies readonly SceneDefinition[];

export const SCENE_BY_ID: Readonly<Record<SceneId, SceneDefinition>> =
  Object.fromEntries(SCENES.map((scene) => [scene.id, scene])) as Record<
    SceneId,
    SceneDefinition
  >;
