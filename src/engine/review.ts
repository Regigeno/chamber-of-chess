import { Chess, type Square } from "chess.js";
import { isBookReply } from "../domain/book";
import { everyOpeningLine } from "../domain/books";
import { classify, type Annotation, type ClassifyInput } from "../domain/classify";
import { cerberusHead } from "../domain/cerberus";
import { getStockfish, type InfoLine } from "./uci";

export type ReviewedPly = {
  annotation: Annotation;
  bestSan: string | null;
  bestUci: string | null;
  loss: number;
};

const VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export async function reviewWithStockfish(
  history: string[],
  onProgress?: (done: number, total: number) => void,
): Promise<ReviewedPly[]> {
  const client = getStockfish();
  if (client.options.size === 0) await client.init();
  await client.configure([
    "setoption name UCI_LimitStrength value false",
    "setoption name MultiPV value 2",
  ]);
  const result: ReviewedPly[] = [];
  const game = new Chess();
  for (const san of history) {
    const fen = game.fen();
    const before = snapshot(game);
    const played = game.move(san);
    const analysis = await client.go(fen, "go depth 8 movetime 220");
    const best = analysis.lines[0];
    const playedUci = `${played.from}${played.to}${played.promotion ?? ""}`;
    let playedScore = best?.score ?? 0;
    if (best?.pv[0] && best.pv[0] !== playedUci) {
      const follow = await client.go(game.fen(), "go depth 6 movetime 160");
      if (follow.lines[0]) playedScore = -follow.lines[0].score;
    }
    result.push(judge(before, played, analysis.lines, playedScore, historyBefore(history, result.length)));
    onProgress?.(result.length, history.length);
  }
  return result;
}

export async function reviewWithCerberus(
  history: string[],
  onProgress?: (done: number, total: number) => void,
): Promise<ReviewedPly[] | null> {
  const status = await fetch("/api/cerberus").then((response) => response.json() as Promise<{ available: boolean }>);
  if (!status.available) return null;
  const result: ReviewedPly[] = [];
  const game = new Chess();
  for (const san of history) {
    const fen = game.fen();
    const before = snapshot(game);
    const played = game.move(san);
    const best = await cerberusMove(fen);
    const afterFen = new Chess(fen);
    afterFen.move(san);
    const after = await cerberusMove(afterFen.fen());
    const bestScore = best.score;
    const playedScore = after.score == null ? bestScore : -after.score;
    const lines: InfoLine[] = [
      { depth: 1, multipv: 1, score: bestScore ?? 0, pv: best.uci ? [best.uci] : [] },
    ];
    result.push(judge(before, played, lines, playedScore ?? bestScore ?? 0, historyBefore(history, result.length)));
    onProgress?.(result.length, history.length);
  }
  return result;
}

async function cerberusMove(fen: string): Promise<{ uci: string | null; score: number | null }> {
  const response = await fetch("/api/cerberus", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ fen }),
  });
  if (!response.ok) return { uci: null, score: null };
  return (await response.json()) as { uci: string | null; score: number | null };
}

function historyBefore(history: string[], index: number): string[] {
  return history.slice(0, index);
}

type Snap = ReturnType<typeof snapshot>;

function snapshot(game: Chess) {
  return {
    fen: game.fen(),
    turn: game.turn(),
    material: material(game, game.turn()),
    legal: game.moves({ verbose: true }),
    last: game.history({ verbose: true }).at(-1) ?? null,
  };
}

function material(game: Chess, color: "w" | "b"): number {
  let total = 0;
  for (const row of game.board()) {
    for (const piece of row) {
      if (piece && piece.color === color) total += VALUES[piece.type] ?? 0;
    }
  }
  return total;
}

function uciOf(move: { from: string; to: string; promotion?: string }): string {
  return `${move.from}${move.to}${move.promotion ?? ""}`;
}

function judge(
  before: Snap,
  played: { from: string; to: string; promotion?: string; san: string; captured?: string },
  infos: InfoLine[],
  playedScore: number,
  history: string[],
): ReviewedPly {
  const best = infos[0];
  const second = infos[1];
  const bestUci = best?.pv[0] ?? null;
  const playedUci = uciOf(played);
  const isBest = !bestUci || playedUci === bestUci;
  const bestScore = best?.score ?? playedScore;
  const loss = isBest ? 0 : Math.max(0, bestScore - playedScore);
  const trial = new Chess(before.fen);
  const bestMove = bestUci
    ? trial.move({
        from: bestUci.slice(0, 2) as Square,
        to: bestUci.slice(2, 4) as Square,
        promotion: (bestUci[4] as "q" | undefined) || undefined,
      })
    : null;
  const after = new Chess(before.fen);
  after.move({
    from: played.from as Square,
    to: played.to as Square,
    promotion: played.promotion as "q" | undefined,
  });
  const sacrificed = material(after, before.turn) < before.material;
  const recaptureSquare = before.last?.captured ? before.last.to : null;
  const capturesThere = before.legal.filter((move) => move.to === recaptureSquare && move.captured);
  const obviousRecapture = Boolean(recaptureSquare && played.to === recaptureSquare && played.captured);
  const input: ClassifyInput = {
    centipawnLoss: loss,
    inBook: isBookReply(everyOpeningLine(), history, played.san),
    onlyMove: before.legal.length === 1 || (isBest && second != null && bestScore - second.score >= 41),
    isBest,
    sacrifice: sacrificed,
    forcedRecapture: obviousRecapture && capturesThere.length === 1,
    obviousRecapture,
    clearAlternative: second != null && bestScore - second.score >= 80,
    bestIsCaptureOrCheck: Boolean(bestMove && (bestMove.captured || bestMove.san.includes("+") || bestMove.san.includes("#"))),
    playedIsSacrificeOrCheck: sacrificed || played.san.includes("+") || played.san.includes("#"),
  };
  return {
    annotation: classify(input),
    bestSan: bestMove?.san ?? null,
    bestUci,
    loss,
  };
}

export function pieceCount(fen: string): number {
  const board = new Chess(fen).board();
  return board.flat().filter(Boolean).length;
}

export { cerberusHead };
