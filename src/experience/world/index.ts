import type { SceneId } from '../types';
import { createArsenal } from './arsenal';
import { createAwakening } from './awakening';
import { createChronicles } from './chronicles';
import { createExpeditions } from './expeditions';
import { createIdentity } from './identity';
import type { EnvironmentFactory } from './kit';

/** Built environments. A scene without one fades the canvas out, so its chapter keeps the original artwork. */
export const ENVIRONMENTS: Partial<Record<SceneId, EnvironmentFactory>> = {
  awakening: createAwakening,
  identity: createIdentity,
  arsenal: createArsenal,
  expeditions: createExpeditions,
  chronicles: createChronicles,
};
