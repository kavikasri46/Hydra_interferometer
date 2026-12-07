export class InterferenceCalculator {
  constructor(tolerance = 0.15) {
    this.tolerance = tolerance;
  }

  setTolerance(tolerance) {
    this.tolerance = tolerance;
  }

  evaluateTarget(arrivals) {
    if (!arrivals || arrivals.length === 0) {
      return {
        status: 'none',
        resultantAmplitude: 0,
        maxPossibleAmplitude: 0,
        accuracy: 0,
        cancelled: false
      };
    }

    let sumCos = 0;
    let sumSin = 0;
    let maxPossible = 0;

    for (const w of arrivals) {
      sumCos += w.amplitude * Math.cos(w.phase);
      sumSin += w.amplitude * Math.sin(w.phase);
      maxPossible += Math.abs(w.amplitude);
    }

    const resultant = Math.hypot(sumCos, sumSin);
    const cancelled = arrivals.length >= 2 && resultant <= this.tolerance;

    let status = 'constructive';
    if (cancelled) {
      status = 'cancelled';
    } else if (arrivals.length >= 2 && resultant < maxPossible * 0.6) {
      status = 'partial';
    }

    const accuracy = maxPossible > 0
      ? Math.max(0, Math.min(100, Math.round((1 - resultant / maxPossible) * 100)))
      : 0;

    return {
      status,
      resultantAmplitude: Number(resultant.toFixed(3)),
      maxPossibleAmplitude: Number(maxPossible.toFixed(3)),
      accuracy,
      cancelled
    };
  }
}
