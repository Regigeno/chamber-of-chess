import type { Habits } from "./style";
import { FLAT_HABITS } from "./style";

export const ELO_MIN = 250;
export const ELO_MAX = 1100;

export type PlayWeights = {
  depth: number;
  skill: number;
  style: number;
  noise: number;
  memory: number;
  allowBlunder: boolean;
  habits: Habits;
};

export function clampElo(elo: number): number {
  return Math.max(ELO_MIN, Math.min(ELO_MAX, Math.round(elo)));
}

/** 250 leans on style. 1100 follows Stockfish's label. */
export function playWeights(elo: number, habits: Habits = FLAT_HABITS): PlayWeights {
  const rating = clampElo(elo);
  const t = (rating - ELO_MIN) / (ELO_MAX - ELO_MIN);
  return {
    depth: Math.round(2 + t * 4),
    skill: 0.35 + t * 0.5,
    style: 0.3,
    noise: 0.05,
    memory: 1.5,
    allowBlunder: rating <= 500,
    habits,
  };
}

export function thinkMs(elo: number): number {
  const rating = clampElo(elo);
  const t = (rating - ELO_MIN) / (ELO_MAX - ELO_MIN);
  return Math.round(1600 - t * 700);
}
