import type { SceneId } from '../types';
import { createArsenal } from './arsenal';
import { createAscension } from './ascension';
import { createAwakening } from './awakening';
import { createChronicles } from './chronicles';
import { createExpeditions } from './expeditions';
import { createIdentity } from './identity';
import type { EnvironmentFactory } from './kit';

/**
 * Built environments, in any order. The director uses them in story order up to the first missing one, and fades
 * the canvas out after it, so a chapter without an environment keeps its original artwork.
 */
export const ENVIRONMENTS: Partial<Record<SceneId, EnvironmentFactory>> = {
  awakening: createAwakening,
  identity: createIdentity,
  arsenal: createArsenal,
  expeditions: createExpeditions,
  chronicles: createChronicles,
  ascension: createAscension,
};
