import type { Annotation } from "./classify";

export type CoachId = "bobby" | "solas" | "grook" | "gpt" | "rocky" | "garnett";

export type Coach = {
  id: CoachId;
  name: string;
  mark: string;
};

export const COACHES: Coach[] = [
  { id: "bobby", name: "Bobby", mark: "robot" },
  { id: "solas", name: "Solas", mark: "hex" },
  { id: "grook", name: "Grook", mark: "rook" },
  { id: "gpt", name: "GPT", mark: "model" },
  { id: "rocky", name: "Rocky", mark: "rock" },
  { id: "garnett", name: "Garnett Beige", mark: "can" },
];

const ROCKY: Record<Annotation, string> = {
  book: "📖",
  forced: ">",
  brilliant: "✨",
  great: "👍",
  best: "*",
  excellent: "🙂",
  good: "✓",
  interesting: "!?",
  inaccuracy: "😕",
  mistake: "😬",
  miss: "👀",
  blunder: "💥",
};

type Line = (san: string, best: string | null) => string;

const straight = (label: string): Line => (san, best) =>
  best && best !== san ? `${san} is ${label}. ${best} was the move.` : `${san} is ${label}.`;

const BOBBY: Record<Annotation, Line> = {
  book: (san) => `${san} is still in the book.`,
  forced: (san) => `${san} is the only move.`,
  brilliant: (san) => `${san} is a sound sacrifice.`,
  great: (san) => `${san} is a strong find.`,
  best: (san) => `${san} is the best move.`,
  excellent: straight("excellent"),
  good: straight("good"),
  interesting: (san) => `${san} is playable and sharp.`,
  inaccuracy: straight("an inaccuracy"),
  mistake: straight("a mistake"),
  miss: (san, best) => (best ? `${san} misses ${best}.` : `${san} misses the tactic.`),
  blunder: straight("a blunder"),
};

const SOLAS: Record<Annotation, Line> = {
  book: (san) => `${san}. The path is known. Walk it.`,
  forced: (san) => `There is one road. ${san}.`,
  brilliant: (san) => `${san} gives something up and keeps the truth.`,
  great: (san) => `${san} sees further than the obvious reply.`,
  best: (san) => `${san} is the clear choice.`,
  excellent: (san) => `${san} keeps the position sound.`,
  good: (san) => `${san} is enough.`,
  interesting: (san) => `${san} stirs the position. Stay awake.`,
  inaccuracy: (san, best) => (best ? `${san} loosens the thread. ${best} holds it.` : `${san} loosens the thread.`),
  mistake: (san, best) => (best ? `${san} costs more than it returns. Prefer ${best}.` : `${san} costs more than it returns.`),
  miss: (san, best) => (best ? `The moment was ${best}. ${san} lets it pass.` : `${san} lets the moment pass.`),
  blunder: (san, best) => (best ? `${san} opens a wound. ${best} would have closed it.` : `${san} opens a wound.`),
};

const GROOK: Record<Annotation, Line> = {
  book: (san) => `${san}. Book move.`,
  forced: (san) => `Only ${san}.`,
  brilliant: (san) => `${san}. Give piece. Still good.`,
  great: (san) => `${san}. Strong move.`,
  best: (san) => `${san}. Best.`,
  excellent: (san) => `${san}. Fine.`,
  good: (san) => `${san}. Ok.`,
  interesting: (san) => `${san}. Sharp.`,
  inaccuracy: (san, best) => (best ? `${san} slip. Play ${best}.` : `${san} slip.`),
  mistake: (san, best) => (best ? `${san} bad. ${best} better.` : `${san} bad.`),
  miss: (san, best) => (best ? `Miss ${best}. Played ${san}.` : `Miss tactic. Played ${san}.`),
  blunder: (san, best) => (best ? `${san} hang. Take with ${best}.` : `${san} hang.`),
};

const GPT: Record<Annotation, Line> = {
  book: (san) => `${san} was already written. The record keeps it.`,
  forced: (san) => `Every other move loses the shape of the game. ${san} remains.`,
  brilliant: (san) => `${san} spends material, and the position still bends toward you.`,
  great: (san) => `${san} is the move the quiet alternatives were hiding.`,
  best: (san) => `${san} is what the search returns when nothing is spared.`,
  excellent: (san) => `${san} changes almost nothing the engine wanted.`,
  good: (san) => `${san} is acceptable. The position remembers a slightly better idea.`,
  interesting: (san) => `${san} invites complications the position did not require.`,
  inaccuracy: (san, best) =>
    best ? `${san} gives the position a small crack. ${best} would have left it whole.` : `${san} gives the position a small crack.`,
  mistake: (san, best) =>
    best ? `${san} hands over something you did not need to give. ${best} keeps it.` : `${san} hands over something you did not need to give.`,
  miss: (san, best) =>
    best ? `The tactic was ${best}. ${san} looks past it, and the chance closes.` : `${san} looks past the tactic, and the chance closes.`,
  blunder: (san, best) =>
    best ? `${san} is a serious loss. The position was asking for ${best}.` : `${san} is a serious loss.`,
};

const GARNETT_BAD = new Set<Annotation>(["inaccuracy", "mistake", "miss", "blunder"]);

const GARNETT_INSULT: Record<"inaccuracy" | "mistake" | "miss" | "blunder", Line> = {
  inaccuracy: (san, best) =>
    best ? `${san}? That's sloppy. ${best} was sitting right there.` : `${san}? That's sloppy.`,
  mistake: (san, best) =>
    best ? `${san} is a mess. Even ${best} was obvious.` : `${san} is a mess.`,
  miss: (san, best) =>
    best ? `You walked past ${best}. ${san} is what people play when they aren't looking.` : `${san} is what people play when they aren't looking.`,
  blunder: (san) => `${san}. Into the can. That move belongs with the rest of the garbage.`,
};

const GARNETT_FLAT: Record<Annotation, Line> = {
  book: (san) => `${san}. Book.`,
  forced: (san) => `${san}. Only move.`,
  brilliant: (san) => `${san}. Fine. Don't get proud.`,
  great: (san) => `${san}. Adequate.`,
  best: (san) => `${san}. That's the move. Barely worth mentioning.`,
  excellent: (san) => `${san}. Close enough.`,
  good: (san) => `${san}. It'll do.`,
  interesting: (san) => `${san}. Cute.`,
  inaccuracy: (san, best) => (best ? `${san} is inaccurate. ${best} was better.` : `${san} is inaccurate.`),
  mistake: (san, best) => (best ? `${san} is a mistake. ${best} was better.` : `${san} is a mistake.`),
  miss: (san, best) => (best ? `${san} misses ${best}.` : `${san} misses the tactic.`),
  blunder: (san, best) => (best ? `${san} is a blunder. ${best} was the move.` : `${san} is a blunder.`),
};

export function coachLine(
  coach: CoachId,
  annotation: Annotation,
  san: string,
  best: string | null,
  insult: boolean,
): string {
  if (coach === "rocky") return ROCKY[annotation];
  if (coach === "garnett") {
    if (insult && GARNETT_BAD.has(annotation)) {
      return GARNETT_INSULT[annotation as "inaccuracy"](san, best);
    }
    return GARNETT_FLAT[annotation](san, best);
  }
  const table = coach === "bobby" ? BOBBY : coach === "solas" ? SOLAS : coach === "grook" ? GROOK : GPT;
  return table[annotation](san, best);
}
