import type { SceneDefinition, SceneId } from './types';

/**
 * The six environments of one continuous world.
 *
 * Each environment is built around its own `origin`; camera poses are relative to it. The environments sit along a
 * single path (descend from the sky, along a hall, out into daylight, into a library, up through the clouds), and
 * `transition` shapes the camera flight from one into the next.
 *
 * Compositions keep their focal point away from each chapter's copy (left in most chapters, right in About).
 * Projects is an ivory chapter with dark text, so Expeditions is the one bright, sunlit environment.
 *
 * `progress` ranges are fallbacks only: at runtime each scene's range is measured from its `sectionId` element
 * (see measureSceneRange).
 */
export const SCENES = [
  {
    id: 'awakening',
    order: 0,
    label: 'The Awakening',
    sectionId: 'home',
    progress: { start: 0, end: 0.16 },
    origin: [0, 0, 0],
    transition: { through: [0, -58, -40], haze: 0.03, hazeColor: '#5d7383', bank: 0 },
    camera: {
      enter: { position: [-6, 15, 56], target: [-4, 8, -8], fov: 40 },
      exit: { position: [-2, 12, 44], target: [7, 10, -8], fov: 36 },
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
    origin: [0, -60, -200],
    transition: { through: [1, -55.5, -300], haze: 0.06, hazeColor: '#050608', bank: 5 },
    camera: {
      enter: { position: [0, 3.5, 15], target: [1, 3.5, -8], fov: 40 },
      exit: { position: [0, 4.5, 10], target: [0.5, 5, -10], fov: 38 },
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
    origin: [0, -60, -420],
    transition: { through: [-2, -30, -560], haze: 0.07, hazeColor: '#fff1da', bank: -7 },
    camera: {
      enter: { position: [0, 5, 17], target: [4, 6, -6], fov: 43 },
      exit: { position: [-1, 6, 10], target: [6, 7, -12], fov: 40 },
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
    origin: [0, -20, -650],
    transition: { through: [4, -14, -790], haze: 0.05, hazeColor: '#4a3346', bank: 4 },
    camera: {
      enter: { position: [0, 8, 24], target: [0, 8.5, 0], fov: 46 },
      exit: { position: [1.5, 9, -38], target: [0, 12, -90], fov: 42 },
    },
    palette: {
      background: '#E9D6BC',
      primary: '#B96C42',
      accent: '#D7B77A',
      atmosphere: '#E3C7A5',
    },
    density: { foreground: 4, midground: 15, background: 28, particles: 0 },
  },
  {
    id: 'chronicles',
    order: 4,
    label: 'The Chronicles',
    sectionId: 'journey',
    progress: { start: 0.69, end: 0.85 },
    origin: [5, -20, -880],
    transition: { through: [5, 55, -878], haze: 0.05, hazeColor: '#c3cbe0', bank: -3 },
    camera: {
      enter: { position: [-7, 4, 9], target: [-6, 5, -6], fov: 44 },
      exit: { position: [-7, 18, 3], target: [-3, 27, -6], fov: 40 },
    },
    palette: {
      background: '#191B27',
      primary: '#D7B77A',
      accent: '#6F7897',
      atmosphere: '#62657D',
    },
    density: { foreground: 6, midground: 16, background: 26, particles: 0 },
  },
  {
    id: 'ascension',
    order: 5,
    label: 'The Ascension',
    sectionId: 'contact',
    progress: { start: 0.85, end: 1 },
    origin: [5, 120, -880],
    camera: {
      enter: { position: [0, 7, 18], target: [6, 10, -10], fov: 40 },
      exit: { position: [6, 20, -6], target: [10, 29, -70], fov: 36 },
    },
    palette: {
      background: '#070A1C',
      primary: '#F0E9D9',
      accent: '#D7B77A',
      atmosphere: '#3A3456',
    },
    density: { foreground: 3, midground: 9, background: 20, particles: 1200 },
  },
] as const satisfies readonly SceneDefinition[];

export const SCENE_BY_ID: Readonly<Record<SceneId, SceneDefinition>> =
  Object.fromEntries(SCENES.map((scene) => [scene.id, scene])) as Record<
    SceneId,
    SceneDefinition
  >;
