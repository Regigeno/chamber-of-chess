export type Annotation =
  | "book"
  | "forced"
  | "brilliant"
  | "great"
  | "best"
  | "miss"
  | "blunder"
  | "mistake"
  | "inaccuracy"
  | "interesting"
  | "good"
  | "excellent";

export const GLYPH: Record<Annotation, string> = {
  book: "ඞ",
  forced: ">",
  brilliant: "!!",
  great: "!",
  best: "*",
  miss: "X",
  blunder: "??",
  mistake: "?",
  inaccuracy: "?!",
  interesting: "!?",
  good: "✓",
  excellent: "b",
};

export const ANNOTATION_NAME: Record<Annotation, string> = {
  book: "Book",
  forced: "Forced",
  brilliant: "Brilliant",
  great: "Great",
  best: "Best",
  miss: "Miss",
  blunder: "Blunder",
  mistake: "Mistake",
  inaccuracy: "Inaccuracy",
  interesting: "Interesting",
  good: "Good",
  excellent: "Excellent",
};

export type ClassifyInput = {
  centipawnLoss: number;
  inBook: boolean;
  onlyMove: boolean;
  isBest: boolean;
  sacrifice: boolean;
  forcedRecapture: boolean;
  obviousRecapture: boolean;
  clearAlternative: boolean;
  bestIsCaptureOrCheck: boolean;
  playedIsSacrificeOrCheck: boolean;
};

/**
 * First match wins, in the order the chamber uses:
 * Book, Forced, Brilliant, Great, Best, Miss, Blunder, Mistake, Inaccuracy, Interesting, Good, Excellent.
 */
export function classify(input: ClassifyInput): Annotation {
  const loss = Math.max(0, input.centipawnLoss);
  if (input.inBook && loss <= 80) return "book";
  if (input.onlyMove) return "forced";
  if (input.sacrifice && input.isBest && !input.forcedRecapture) return "brilliant";
  if (input.isBest && input.clearAlternative && !input.obviousRecapture) return "great";
  if (input.isBest) return "best";
  if (input.bestIsCaptureOrCheck && loss >= 200) return "miss";
  if (loss > 180) return "blunder";
  if (loss >= 81) return "mistake";
  if (loss >= 41) return "inaccuracy";
  if (input.playedIsSacrificeOrCheck && loss >= 16 && loss <= 80) return "interesting";
  if (loss >= 16) return "good";
  return "excellent";
}
