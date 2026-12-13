import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { bookMove, isBookReply } from "./book";
import { everyOpeningLine, openingLines } from "./books";
import { cerberusHead } from "./cerberus";
import { classify } from "./classify";
import { strengthFor } from "./strength";

const base = {
  centipawnLoss: 0,
  inBook: false,
  onlyMove: false,
  isBest: false,
  sacrifice: false,
  forcedRecapture: false,
  obviousRecapture: false,
  clearAlternative: false,
  bestIsCaptureOrCheck: false,
  playedIsSacrificeOrCheck: false,
};

describe("opening book", () => {
  it("stays on the English", () => {
    const lines = openingLines("english");
    expect(bookMove(lines, [])).toBe("c4");
    expect(bookMove(lines, ["c4", "e5"])).toBe("Nc3");
    expect(bookMove(lines, ["c4", "c5", "Nc3", "Nc6"])).toBe("g3");
  });

  it("leaves the line when the opponent deviates", () => {
    expect(bookMove(openingLines("english"), ["c4", "a5"])).toBeNull();
    expect(bookMove(openingLines("boi"), ["e4", "e5", "Nf3"])).toBeNull();
    expect(bookMove(openingLines("berlin"), ["e4", "e5", "Nf3", "Nc6", "Bc4"])).toBeNull();
  });

  it("recognizes a booked reply and ignores an illegal one that is not in the line", () => {
    const lines = openingLines("alien");
    expect(isBookReply(lines, ["e4", "c6", "d4", "d5", "Nd2", "dxe4", "Nxe4", "Nf6", "Ng5", "h6"], "Nxf7")).toBe(true);
    expect(isBookReply(lines, ["e4", "c6"], "Qh5")).toBe(false);
    const game = new Chess();
    game.move("e4");
    game.move("c6");
    expect(game.moves()).not.toContain("Nxf7");
  });

  it("covers every bot line with legal moves until the line ends", () => {
    for (const line of everyOpeningLine()) {
      const game = new Chess();
      for (const san of line) {
        expect(() => game.move(san)).not.toThrow();
      }
    }
  });
});

describe("strength", () => {
  it("maps the slider onto Stockfish and Fairy-Stockfish", () => {
    expect(strengthFor(100)).toEqual({ engine: "fairy", skill: -20 });
    expect(strengthFor(1319)).toEqual({ engine: "fairy", skill: 0 });
    expect(strengthFor(1320)).toEqual({ engine: "stockfish", elo: 1320 });
    expect(strengthFor(2800)).toEqual({ engine: "stockfish", elo: 2800 });
    expect(strengthFor(50)).toEqual({ engine: "fairy", skill: -20 });
    expect(strengthFor(4000)).toEqual({ engine: "stockfish", elo: 2800 });
  });
});

describe("annotations", () => {
  it("follows the first matching label", () => {
    expect(classify({ ...base, inBook: true, centipawnLoss: 10 })).toBe("book");
    expect(classify({ ...base, inBook: true, centipawnLoss: 100 })).toBe("mistake");
    expect(classify({ ...base, onlyMove: true, sacrifice: true, isBest: true })).toBe("forced");
    expect(classify({ ...base, sacrifice: true, isBest: true })).toBe("brilliant");
    expect(classify({ ...base, sacrifice: true, isBest: true, forcedRecapture: true })).not.toBe("brilliant");
    expect(classify({ ...base, isBest: true, clearAlternative: true })).toBe("great");
    expect(classify({ ...base, isBest: true, obviousRecapture: true, clearAlternative: true })).toBe("best");
    expect(classify({ ...base, isBest: true })).toBe("best");
    expect(classify({ ...base, bestIsCaptureOrCheck: true, centipawnLoss: 220 })).toBe("miss");
    expect(classify({ ...base, centipawnLoss: 220 })).toBe("blunder");
    expect(classify({ ...base, centipawnLoss: 100 })).toBe("mistake");
    expect(classify({ ...base, centipawnLoss: 50 })).toBe("inaccuracy");
    expect(classify({ ...base, playedIsSacrificeOrCheck: true, centipawnLoss: 20 })).toBe("interesting");
    expect(classify({ ...base, centipawnLoss: 20 })).toBe("good");
    expect(classify({ ...base, centipawnLoss: 5 })).toBe("excellent");
  });
});

describe("Cerberus", () => {
  it("switches heads by piece count", () => {
    expect(cerberusHead(32)).toBe("patricia");
    expect(cerberusHead(22)).toBe("patricia");
    expect(cerberusHead(21)).toBe("velvet-risky");
    expect(cerberusHead(13)).toBe("velvet-risky");
    expect(cerberusHead(12)).toBe("velvet-normal");
  });
});
