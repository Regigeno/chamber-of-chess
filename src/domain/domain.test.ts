import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { bookMove, isBookReply } from "./book";
import { everyOpeningLine, openingLines } from "./books";
import { cerberusHead } from "./cerberus";
import { classify } from "./classify";
import { pickCandidate, scoreCandidate, type Candidate } from "./score";
import { FLAT_HABITS, type Habits } from "./style";
import { clampElo, playWeights, thinkMs } from "./strength";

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
  it("searches deeper and trusts the oracle more as the rating rises", () => {
    expect(playWeights(250).depth).toBe(2);
    expect(playWeights(1100).depth).toBe(6);
    expect(playWeights(250).skill).toBeCloseTo(0.35);
    expect(playWeights(1100).skill).toBeCloseTo(0.85);
    expect(clampElo(50)).toBe(250);
    expect(clampElo(4000)).toBe(1100);
    expect(thinkMs(250)).toBe(1600);
    expect(thinkMs(1100)).toBe(900);
  });
});

describe("score", () => {
  const rng = () => 0.5;

  it("keeps a three-piece lead ahead of a shuffle at 500", () => {
    const lead = candidate({ tactical: 900 });
    const shuffle = candidate({ tactical: 0, capture: true });
    const habits: Habits = { ...FLAT_HABITS, capture: 1 };
    const weights = playWeights(500, habits);
    expect(scoreCandidate(lead, weights)).toBeGreaterThan(scoreCandidate(shuffle, weights));
  });

  it("lets style break a tie and still refuses a hang", () => {
    const hang = candidate({ tactical: -800, capture: true });
    const safe = candidate({ tactical: 0 });
    const habits: Habits = { ...FLAT_HABITS, capture: 1 };
    const weights = playWeights(250, habits);
    expect(scoreCandidate(safe, weights)).toBeGreaterThan(scoreCandidate(hang, weights));
    const styled = candidate({ tactical: 20, capture: true });
    const plain = candidate({ tactical: 20 });
    expect(scoreCandidate(styled, weights)).toBeGreaterThan(scoreCandidate(plain, weights));
  });

  it("follows the oracle more often at 1100 than at 250", () => {
    const best = candidate({ tactical: 50, uci: "e2e4" });
    const flashy = candidate({ tactical: 0, uci: "d2d4", capture: true });
    const habits: Habits = { ...FLAT_HABITS, capture: 1 };
    expect(pickCandidate([best, flashy], 250, habits, rng).uci).toBe("d2d4");
    expect(pickCandidate([best, flashy], 1100, habits, rng).uci).toBe("e2e4");
  });

  it("prefers a move they have already played in this position", () => {
    const seen = candidate({ tactical: 10, uci: "c2c4", frequency: 1 });
    const fresh = candidate({ tactical: 40, uci: "e2e4" });
    const weights = playWeights(500, FLAT_HABITS);
    expect(scoreCandidate(seen, weights)).toBeGreaterThan(scoreCandidate(fresh, weights));
  });
});

function candidate(patch: Partial<Candidate>): Candidate {
  return {
    uci: "a2a3",
    tactical: 0,
    capture: false,
    check: false,
    trade: false,
    castleKing: false,
    castleQueen: false,
    pawnPush: false,
    frequency: 0,
    ...patch,
  };
}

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
