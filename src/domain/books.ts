/** SAN lines from the start of the game. The bot plays only while the game stays on a line. */
const lines = {
  english: [
    ["c4", "e5", "Nc3", "Nf6", "Nf3", "Nc6", "g3", "d5", "cxd5", "Nxd5"],
    ["c4", "c5", "Nc3", "Nc6", "g3", "g6", "Bg2", "Bg7", "Nf3"],
    ["c4", "Nf6", "Nc3", "e6", "Nf3", "d5", "e3", "Be7", "d4"],
    ["c4", "e6", "Nc3", "d5", "d4", "Nf6", "Nf3", "Be7", "Bg5"],
  ],
  petrov: [
    ["e4", "e5", "Nf3", "Nf6", "Nxe5", "d6", "Nf3", "Nxe4", "d4", "d5"],
    ["e4", "e5", "Nf3", "Nf6", "Nc3", "Nc6", "Bb5", "Bb4", "O-O"],
  ],
  victorBlack: [
    ["e4", "e5", "Nf3", "Nf6", "Nxe5", "d6", "Nf3", "Nxe4", "d4", "d5"],
    ["e4", "e5", "Nf3", "Nf6", "Nc3", "Nc6", "Bb5", "Bb4", "O-O"],
    ["d4", "e5", "dxe5", "Nc6", "Nf3", "Qe7", "Bf4", "Qb4+", "Bd2", "Qxb2"],
    ["d4", "e5", "d5", "Nf6", "Nc3", "d6", "e4"],
    ["d4", "e5", "Nf3", "e4", "Nfd2", "f5", "e3"],
  ],
  englund: [
    ["d4", "e5", "dxe5", "Nc6", "Nf3", "Qe7", "Bf4", "Qb4+", "Bd2", "Qxb2"],
    ["d4", "e5", "d5", "Nf6", "Nc3", "d6", "e4"],
    ["d4", "e5", "Nf3", "e4", "Nfd2", "f5", "e3"],
  ],
  queensGambit: [
    ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5", "Be7", "e3"],
    ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "e6", "e3"],
    ["d4", "Nf6", "c4", "e6", "Nf3", "d5", "Nc3", "Be7", "Bg5"],
    ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3"],
  ],
  queensGambitDeep: [
    ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5", "Be7", "e3", "O-O", "Nf3", "h6"],
    ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "e6", "e3", "Nbd7", "Bd3"],
    ["d4", "Nf6", "c4", "e6", "Nf3", "d5", "Nc3", "Be7", "Bg5", "O-O", "e3"],
  ],
  french: [
    ["e4", "e6", "d4", "d5", "Nc3", "Nf6", "Bg5", "Be7", "e5", "Nfd7"],
    ["e4", "e6", "d4", "d5", "e5", "c5", "c3", "Nc6", "Nf3"],
    ["e4", "e6", "d4", "d5", "Nd2", "Nf6", "e5", "Nfd7", "Bd3"],
    ["e4", "e6", "Nf3", "d5", "exd5", "exd5", "d4", "Nf6"],
  ],
  scandinavian: [
    ["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "d4", "Nf6", "Nf3", "c6"],
    ["e4", "d5", "e5", "c5", "Nf3", "Nc6", "c3"],
    ["e4", "d5", "Nc3", "dxe4", "Nxe4", "Nf6", "Nxf6+", "exf6"],
  ],
  scandinavianShort: [
    ["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5"],
    ["e4", "d5", "e5", "c5"],
    ["e4", "d5", "Nc3", "dxe4", "Nxe4"],
  ],
  zukertort: [
    ["d4", "d5", "Nf3", "Nf6", "e3", "e6", "Bd3", "c5", "b3", "Nc6", "Bb2"],
    ["d4", "Nf6", "Nf3", "d5", "e3", "e6", "Bd3", "c5", "b3"],
    ["d4", "e6", "Nf3", "d5", "e3", "Nf6", "Bd3"],
  ],
  kingsFianchetto: [
    ["g3", "d5", "Bg2", "Nf6", "Nf3", "c5", "O-O", "Nc6", "d3"],
    ["g3", "e5", "Bg2", "Nf6", "Nf3", "Nc6", "O-O", "d5", "d3"],
    ["g3", "c5", "Bg2", "Nc6", "Nf3", "g6", "O-O", "Bg7"],
    ["g3", "Nf6", "Bg2", "g6", "Nf3", "Bg7", "O-O", "O-O"],
  ],
  owen: [
    ["e4", "b6", "d4", "Bb7", "Bd3", "e6", "Nf3", "Nf6", "O-O"],
    ["e4", "b6", "Nc3", "Bb7", "d4", "e6", "Bd3"],
    ["d4", "b6", "e4", "Bb7", "Bd3", "e6", "Nf3"],
    ["d4", "b6", "c4", "Bb7", "Nc3", "e6", "e4"],
  ],
  acceleratedLondon: [
    ["d4", "d5", "Bf4", "Nf6", "e3", "e6", "Nf3", "Bd6", "Bg3", "c5", "c3"],
    ["d4", "Nf6", "Bf4", "d5", "e3", "c5", "c3", "Nc6", "Nf3"],
    ["d4", "e6", "Bf4", "d5", "e3", "Nf6", "Nf3", "Bd6"],
    ["d4", "g6", "Bf4", "Bg7", "e3", "d6", "Nf3", "Nf6"],
  ],
  boi: [
    ["e4", "e5", "Bc4", "Bc5", "Nf3", "Nc6", "c3", "Nf6", "d3"],
    ["e4", "e5", "Bc4", "Bc5", "d3", "Nf6", "Nf3", "d6", "O-O"],
    ["e4", "e5", "Bc4", "Bc5", "Nc3", "Nf6", "Nf3", "Nc6", "d3"],
  ],
  ruy: [
    ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7", "Re1"],
    ["e4", "e5", "Nf3", "Nc6", "Bb5", "Nf6", "O-O", "Nxe4", "d4"],
    ["e4", "e5", "Nf3", "Nc6", "Bb5", "d6", "d4", "Bd7", "Nc3"],
  ],
  sicilian: [
    ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"],
    ["e4", "c5", "Nf3", "Nc6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3"],
    ["e4", "c5", "Nc3", "Nc6", "g3", "g6", "Bg2", "Bg7", "d3"],
    ["e4", "c5", "c3", "d5", "exd5", "Qxd5", "d4", "Nf6"],
  ],
  vienna: [
    ["e4", "e5", "Nc3", "Nf6", "Bc4", "Nc6", "Nf3", "Bc5", "d3"],
    ["e4", "e5", "Nc3", "Nc6", "Bc4", "Nf6", "Nf3", "Bc5"],
    ["e4", "e5", "Nc3", "Nf6", "f4", "d5", "fxe5", "Nxe4", "Nf3"],
  ],
  caro: [
    ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Nf6", "Nxf6+", "exf6"],
    ["e4", "c6", "d4", "d5", "e5", "Bf5", "Nf3", "e6", "Be2"],
    ["e4", "c6", "d4", "d5", "exd5", "cxd5", "c4", "Nf6", "Nc3"],
  ],
  giuoco: [
    ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d3", "d6", "O-O"],
    ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "d3", "Bc5", "c3", "d6"],
  ],
  najdorf: [
    ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6", "Be3", "e5"],
    ["e4", "c5", "Nf3", "d6", "Bb5+", "Bd7", "Bxd7+", "Qxd7", "O-O"],
    ["e4", "c5", "Nc3", "d6", "Nf3", "Nf6", "d4", "cxd4", "Nxd4"],
  ],
  berlin: [
    ["e4", "e5", "Nf3", "Nc6", "Bb5", "Nf6", "O-O", "Nxe4", "d4", "Nd6", "Bxc6"],
    ["e4", "e5", "Nf3", "Nc6", "Bb5", "Nf6", "d3", "Bc5", "O-O", "d6"],
  ],
  alien: [
    ["e4", "c6", "d4", "d5", "Nd2", "dxe4", "Nxe4", "Nf6", "Ng5", "h6", "Nxf7", "Kxf7", "Nf3", "Bf5", "Ne5+"],
    ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Nf6", "Ng5", "h6", "Nxf7", "Kxf7", "Nf3"],
  ],
  elephant: [
    ["e4", "e5", "Nf3", "d5", "exd5", "e4", "Qe2", "Nf6", "d3", "Qxd5"],
    ["e4", "e5", "Nf3", "d5", "Nxe5", "Bd6", "d4", "dxe4", "Bc4"],
  ],
  catalan: [
    ["d4", "Nf6", "c4", "e6", "g3", "d5", "Bg2", "Be7", "Nf3", "O-O", "O-O"],
    ["d4", "d5", "c4", "e6", "Nf3", "Nf6", "g3", "Be7", "Bg2", "O-O"],
    ["d4", "e6", "c4", "d5", "g3", "Nf6", "Bg2", "Be7", "Nf3"],
    ["d4", "Nf6", "c4", "g6", "g3", "Bg7", "Bg2", "O-O", "Nf3"],
  ],
  acceleratedDragon: [
    ["e4", "c5", "Nf3", "Nc6", "d4", "cxd4", "Nxd4", "g6", "Nc3", "Bg7", "Be3"],
    ["e4", "c5", "Nf3", "Nc6", "Nc3", "g6", "d4", "cxd4", "Nxd4", "Bg7"],
    ["e4", "c5", "Nf3", "g6", "d4", "cxd4", "Nxd4", "Bg7", "Nc3"],
    ["e4", "c5", "Nc3", "Nc6", "g3", "g6", "Bg2", "Bg7", "d3"],
  ],
  reti: [
    ["Nf3", "d5", "c4", "e6", "g3", "Nf6", "Bg2", "Be7", "O-O", "O-O"],
    ["Nf3", "Nf6", "g3", "g6", "Bg2", "Bg7", "O-O", "O-O", "d3"],
    ["Nf3", "c5", "g3", "Nc6", "Bg2", "g6", "O-O", "Bg7"],
    ["Nf3", "d5", "g3", "Nf6", "Bg2", "c6", "O-O", "Bf5"],
  ],
  modern: [
    ["e4", "g6", "d4", "Bg7", "Nc3", "d6", "Nf3", "Nf6", "Be2"],
    ["d4", "g6", "c4", "Bg7", "Nc3", "d6", "e4", "Nf6"],
    ["Nf3", "g6", "g3", "Bg7", "Bg2", "Nf6", "O-O"],
    ["c4", "g6", "Nc3", "Bg7", "g3", "Nf6", "Bg2"],
  ],
  larsen: [
    ["b3", "e5", "Bb2", "Nc6", "e3", "Nf6", "Bb5", "d6"],
    ["b3", "d5", "Bb2", "Nf6", "e3", "e6", "Nf3", "Be7"],
    ["b3", "Nf6", "Bb2", "g6", "e3", "Bg7", "Nf3"],
    ["b3", "c5", "Bb2", "Nc6", "e3", "d5", "Bb5"],
  ],
  italian: [
    ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d3", "d6"],
    ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "d3", "Be7", "O-O", "O-O"],
    ["e4", "e5", "Nf3", "Nc6", "Bc4", "Be7", "d3", "Nf6", "O-O"],
  ],
} as const;

export type BookId = keyof typeof lines;

export function openingLines(id: BookId): readonly (readonly string[])[] {
  return lines[id];
}

export function everyOpeningLine(): readonly (readonly string[])[] {
  return Object.values(lines).flat();
}
