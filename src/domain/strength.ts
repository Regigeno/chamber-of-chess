export const ELO_MIN = 100;
export const ELO_MAX = 2800;
export const STOCKFISH_FLOOR = 1320;

export type Strength =
  | { engine: "stockfish"; elo: number }
  | { engine: "fairy"; skill: number };

export function clampElo(elo: number): number {
  return Math.max(ELO_MIN, Math.min(ELO_MAX, Math.round(elo)));
}

/** 1320–2800 uses Stockfish's own dial. Below that, Fairy-Stockfish Skill Level. */
export function strengthFor(elo: number, fairySkillMin = -20): Strength {
  const rating = clampElo(elo);
  const floor = Math.min(0, fairySkillMin);
  if (rating >= STOCKFISH_FLOOR) return { engine: "stockfish", elo: rating };
  const span = STOCKFISH_FLOOR - 1 - ELO_MIN;
  const t = span <= 0 ? 1 : (rating - ELO_MIN) / span;
  const skill = Math.round(floor + t * (0 - floor));
  return { engine: "fairy", skill: Math.max(floor, Math.min(0, skill)) };
}
