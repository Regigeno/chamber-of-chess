import type { Habits } from "./style";
import { playWeights, type PlayWeights } from "./strength";

export type Candidate = {
  uci: string;
  tactical: number;
  capture: boolean;
  check: boolean;
  trade: boolean;
  castleKing: boolean;
  castleQueen: boolean;
  pawnPush: boolean;
  frequency: number;
};

export function squashCp(cp: number): number {
  return cp / (200 + Math.abs(cp));
}

export function personalityScore(move: Candidate, habits: Habits): number {
  const pairs: [boolean, number][] = [
    [move.capture, habits.capture],
    [move.check, habits.check],
    [move.trade, habits.trade],
    [move.castleKing, habits.castleKing],
    [move.castleQueen, habits.castleQueen],
    [move.pawnPush, habits.pawnPush],
  ];
  const total = pairs.reduce((sum, [has, rate]) => {
    const feature = has ? 1 : -1;
    const lean = (rate - 0.5) * 2;
    return sum + feature * lean;
  }, 0);
  return Math.max(-1, Math.min(1, total / pairs.length));
}

export function scoreCandidate(move: Candidate, weights: PlayWeights, noise = 0): number {
  return (
    weights.skill * squashCp(move.tactical) +
    weights.style * personalityScore(move, weights.habits) +
    weights.memory * move.frequency +
    noise
  );
}

export function pickCandidate(candidates: Candidate[], elo: number, habits: Habits, rng: () => number = Math.random): Candidate {
  const weights = { ...playWeights(elo), habits };
  let best = candidates[0];
  let bestScore = -Infinity;
  for (const candidate of candidates) {
    const noise = weights.noise === 0 ? 0 : gaussian(rng) * weights.noise;
    const score = scoreCandidate(candidate, weights, noise);
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  return best;
}

function gaussian(rng: () => number): number {
  const u = Math.max(1e-9, rng());
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
