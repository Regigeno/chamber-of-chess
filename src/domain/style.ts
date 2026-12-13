export type Habits = {
  capture: number;
  check: number;
  trade: number;
  castleKing: number;
  castleQueen: number;
  pawnPush: number;
};

export type StyleProfile = {
  habits: Habits;
  memory: Record<string, Record<string, number>>;
};

export const FLAT_HABITS: Habits = {
  capture: 0.5,
  check: 0.5,
  trade: 0.5,
  castleKing: 0.5,
  castleQueen: 0.5,
  pawnPush: 0.5,
};

/** Habit rates stay flat until each friend's PGN export is measured into these counts. */
const EMPTY: StyleProfile = { habits: FLAT_HABITS, memory: {} };

const PROFILES: Record<string, StyleProfile> = {
  victor: EMPTY,
  gabe: EMPTY,
  ethan: EMPTY,
  jeremy: EMPTY,
  asher: EMPTY,
  max: EMPTY,
};

export function profileFor(id: string): StyleProfile {
  return PROFILES[id] ?? EMPTY;
}

export function positionKey(fen: string): string {
  return fen.split(" ").slice(0, 4).join(" ");
}

export function moveFrequency(profile: StyleProfile, fen: string, uci: string): number {
  const counts = profile.memory[positionKey(fen)];
  if (!counts) return 0;
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  if (total <= 0) return 0;
  return (counts[uci] ?? 0) / total;
}
