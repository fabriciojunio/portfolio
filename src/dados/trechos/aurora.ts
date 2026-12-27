export function computeBaseline(values: readonly number[]): Baseline | undefined {
  const clean = values.filter(Number.isFinite)
  if (clean.length < MIN_BASELINE_SAMPLES) return undefined
  const sorted = [...clean].sort((a, b) => a - b)
  const center = median(sorted)
  const mad = median(sorted.map((v) => Math.abs(v - center)).sort((a, b) => a - b))
  return { median: center, mad, samples: clean.length }
}

/**
 * When almost every baseline value is identical the MAD is zero. The floor keeps the score finite;
 * it should be the measurement resolution of the signal (0.5 % for SpO2, 1 bpm for heart rate),
 * because a relative floor hides clinically relevant drops in tightly regulated signals.
 */
export function modifiedZ(value: number, baseline: Baseline, floor?: number): number {
  const minSpread = floor ?? Math.max(Math.abs(baseline.median) * 0.01, 1e-6)
  return (0.6745 * (value - baseline.median)) / Math.max(baseline.mad, minSpread)
}
