import type { DecisionDef } from '../types/simulation';

/** Pattern strength needed before Fluence intervenes in the app. */
export const DECISION_THRESHOLD = 2.5;

/**
 * How much stronger a competing pattern must be before it replaces the decision
 * already on screen. Stops the intervention flickering between close patterns.
 */
export const SWITCH_MARGIN = 1;

/**
 * Pick the intervention for the strongest detected pattern. The current decision
 * is kept unless another pattern clearly overtakes it.
 */
export function pickDecision(
  decisions: DecisionDef[],
  patternPoints: Record<string, number>,
  currentAction: string | null
): DecisionDef | null {
  const current = decisions.find(d => d.action === currentAction) ?? null;
  let best: DecisionDef | null = null;
  for (const d of decisions) {
    const points = patternPoints[d.pattern] || 0;
    if (points < DECISION_THRESHOLD) continue;
    if (!best || points > (patternPoints[best.pattern] || 0)) best = d;
  }
  if (!best) return current;
  if (current && best !== current) {
    const lead = (patternPoints[best.pattern] || 0) - (patternPoints[current.pattern] || 0);
    if (lead < SWITCH_MARGIN) return current;
  }
  return best;
}
