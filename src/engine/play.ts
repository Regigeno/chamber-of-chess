import { Chess, type Move } from "chess.js";
import { bookMove } from "../domain/book";
import { openingLines, type BookId } from "../domain/books";
import { strengthFor } from "../domain/strength";
import { getFairy, getStockfish, type UciClient } from "./uci";

export async function chooseMove(fen: string, elo: number, book: BookId | null, history: string[]): Promise<Move> {
  const game = new Chess(fen);
  const legal = game.moves({ verbose: true });
  if (legal.length === 0) throw new Error("No legal move.");

  if (book) {
    const san = bookMove(openingLines(book), history);
    if (san) {
      const played = safeMove(fen, san);
      if (played) return played;
    }
  }

  if (elo < 1320 && !crossOriginIsolated) return randomMove(legal);

  try {
    const client = elo >= 1320 ? getStockfish() : getFairy();
    await ensure(client);
    const plan = strengthFor(elo, fairySkillMin());
    if (plan.engine === "stockfish") {
      await client.configure([
        "setoption name UCI_LimitStrength value true",
        `setoption name UCI_Elo value ${plan.elo}`,
        "setoption name MultiPV value 1",
      ]);
      const result = await client.go(fen, "go movetime 350");
      const played = result.best ? safeUci(fen, result.best) : null;
      if (played) return played;
    } else {
      const skill = plan.skill;
      const min = fairySkillMin();
      const span = Math.max(1, 0 - min);
      const depth = 2 + Math.round(((skill - min) / span) * 4);
      await client.configure([
        "setoption name UCI_LimitStrength value false",
        `setoption name Skill Level value ${skill}`,
        "setoption name MultiPV value 1",
        "setoption name Threads value 1",
      ]);
      const result = await client.go(fen, `go depth ${depth} movetime 400`);
      const played = result.best ? safeUci(fen, result.best) : null;
      if (played) return played;
    }
  } catch {
    // Fall through to a legal move so the game can continue.
  }

  return randomMove(legal);
}

function randomMove(legal: Move[]): Move {
  return legal[Math.floor(Math.random() * legal.length)];
}

async function ensure(client: UciClient): Promise<void> {
  if (client.options.size === 0) await client.init();
}

function fairySkillMin(): number {
  const option = getFairy().options.get("Skill Level");
  return option?.min ?? -20;
}

function safeMove(fen: string, san: string): Move | null {
  const game = new Chess(fen);
  try {
    return game.move(san);
  } catch {
    return null;
  }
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
