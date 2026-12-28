/** Noise variance of a point that barely counts. */
const LOOSE = 30;

/**
 * Noise of a point that is fading in: from barely seen at strength 0 to `final` at strength 1.
 * Shrinking the noise tightens the band smoothly, where adding the point at once would jump.
 */
export const fadingNoise = (final: number, strength: number) => LOOSE ** (1 - strength) * final ** strength;
