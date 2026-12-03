export type QualityTier = 'high' | 'balanced' | 'mobile';

export interface QualityProfile {
  tier: QualityTier;
  maxDpr: number;
  shadows: boolean;
  postProcessing: 'full' | 'minimal' | 'off';
  particleScale: number;
  geometryScale: number;
  targetFrameRate: 60 | 30;
}

export const QUALITY_PROFILES: Readonly<Record<QualityTier, QualityProfile>> = {
  high: {
    tier: 'high',
    maxDpr: 1.75,
    shadows: true,
    postProcessing: 'full',
    particleScale: 1,
    geometryScale: 1,
    targetFrameRate: 60,
  },
  balanced: {
    tier: 'balanced',
    maxDpr: 1.35,
    shadows: true,
    postProcessing: 'minimal',
    particleScale: 0.55,
    geometryScale: 0.75,
    targetFrameRate: 60,
  },
  mobile: {
    tier: 'mobile',
    maxDpr: 1,
    shadows: false,
    postProcessing: 'off',
    particleScale: 0.2,
    geometryScale: 0.45,
    targetFrameRate: 30,
  },
};

/** Conservative starting tier. Runtime adaptation should use measured frame time and GPU capability. */
export function getInitialQualityProfile(input: {
  isMobile: boolean;
  /** Tablets and touch-first laptops: keep the world, lighten its density and resolution. */
  isTablet?: boolean;
  prefersReducedMotion: boolean;
  hardwareConcurrency?: number;
}): QualityProfile {
  if (input.isMobile || input.prefersReducedMotion) {
    return QUALITY_PROFILES.mobile;
  }

  if (input.isTablet) {
    return QUALITY_PROFILES.balanced;
  }

  if (
    typeof input.hardwareConcurrency === 'number' &&
    input.hardwareConcurrency > 0 &&
    input.hardwareConcurrency <= 4
  ) {
    return QUALITY_PROFILES.balanced;
  }

  return QUALITY_PROFILES.high;
}
