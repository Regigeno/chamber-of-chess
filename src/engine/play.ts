import { Chess, type Move } from "chess.js";
import { pickCandidate, type Candidate } from "../domain/score";
import { moveFrequency, profileFor } from "../domain/style";
import { playWeights, thinkMs } from "../domain/strength";
import { getStockfish } from "./uci";

export type Chosen = { move: Move; fromGames: boolean };

export async function chooseMove(fen: string, elo: number, botId: string): Promise<Chosen> {
  const started = Date.now();
  const game = new Chess(fen);
  const legal = game.moves({ verbose: true });
  if (legal.length === 0) throw new Error("No legal move.");

  const weights = playWeights(elo, profileFor(botId).habits);
  let chosen = legal[Math.floor(Math.random() * legal.length)];
  let fromGames = false;

  try {
    const client = getStockfish();
    if (client.options.size === 0) await client.init();
    await client.configure([
      "setoption name UCI_LimitStrength value false",
      "setoption name MultiPV value 8",
    ]);
    const result = await client.go(fen, `go depth ${weights.depth} movetime 700`);
    const candidates = candidatesFrom(fen, botId, result.lines.map((line) => ({ uci: line.pv[0], cp: line.score })));
    if (weights.allowBlunder) {
      const extras = legal.filter((move) => !candidates.some((candidate) => candidate.uci === uciOf(move)));
      const extra = extras[Math.floor(Math.random() * extras.length)];
      if (extra) candidates.push(await labelExtra(client, fen, botId, extra));
    }
    if (candidates.length > 0) {
      const pick = pickCandidate(candidates, elo, profileFor(botId).habits);
      const played = safeUci(fen, pick.uci);
      if (played) {
        chosen = played;
        fromGames = pick.frequency > 0;
      }
    }
  } catch {
    // A legal move keeps the game going when the oracle does not answer.
  }

  const remaining = thinkMs(elo) - (Date.now() - started);
  if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
  return { move: chosen, fromGames };
}

async function labelExtra(
  client: { go: (fen: string, go: string) => Promise<{ lines: { score: number }[] }> },
  fen: string,
  botId: string,
  move: Move,
): Promise<Candidate> {
  const after = new Chess(fen);
  after.move(move);
  let cp = -300;
  try {
    const follow = await client.go(after.fen(), "go depth 2 movetime 180");
    if (follow.lines[0]) cp = -follow.lines[0].score;
  } catch {
    cp = -300;
  }
  return toCandidate(fen, botId, move, cp);
}

function candidatesFrom(fen: string, botId: string, lines: { uci?: string; cp: number }[]): Candidate[] {
  const seen = new Set<string>();
  const candidates: Candidate[] = [];
  for (const line of lines) {
    if (!line.uci || seen.has(line.uci)) continue;
    const move = safeUci(fen, line.uci);
    if (!move) continue;
    seen.add(line.uci);
    candidates.push(toCandidate(fen, botId, move, line.cp));
  }
  return candidates;
}

function toCandidate(fen: string, botId: string, move: Move, cp: number): Candidate {
  const values: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const trade = Boolean(move.captured) && (values[move.captured ?? ""] ?? 0) >= (values[move.piece] ?? 0);
  return {
    uci: uciOf(move),
    tactical: cp,
    capture: Boolean(move.captured),
    check: move.san.includes("+") || move.san.includes("#"),
    trade,
    castleKing: move.san === "O-O",
    castleQueen: move.san === "O-O-O",
    pawnPush: move.piece === "p" && !move.captured,
    frequency: moveFrequency(profileFor(botId), fen, uciOf(move)),
  };
}

function uciOf(move: Move): string {
  return `${move.from}${move.to}${move.promotion ?? ""}`;
}

function safeUci(fen: string, uci: string): Move | null {
  const game = new Chess(fen);
  try {
    return game.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4] as "q" | "r" | "b" | "n" | undefined,
    });
  } catch {
    return null;
  }
}
