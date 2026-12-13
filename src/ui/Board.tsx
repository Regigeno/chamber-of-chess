import { useRef, useState, type PointerEvent } from "react";
import type { Square } from "chess.js";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;

const PIECE: Record<string, string> = {
  wk: "♔", wq: "♕", wr: "♖", wb: "♗", wn: "♘", wp: "♙",
  bk: "♚", bq: "♛", br: "♜", bb: "♝", bn: "♞", bp: "♟",
};

export type BoardPiece = { square: Square; color: "w" | "b"; type: string };

type Props = {
  pieces: BoardPiece[];
  flipped: boolean;
  selected: Square | null;
  targets: Square[];
  last: { from: Square; to: Square } | null;
  arrow: { from: Square; to: Square } | null;
  interactive: boolean;
  onPick: (square: Square) => void;
  onDrag: (from: Square, to: Square) => void;
};

export function Board({ pieces, flipped, selected, targets, last, arrow, interactive, onPick, onDrag }: Props) {
  const files = flipped ? [...FILES].reverse() : [...FILES];
  const ranks = flipped ? [...RANKS].reverse() : [...RANKS];
  const bySquare = new Map(pieces.map((piece) => [piece.square, piece]));
  const drag = useRef<{ from: Square; moved: boolean; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const [ghost, setGhost] = useState<{ glyph: string; x: number; y: number } | null>(null);

  function pointerDown(event: PointerEvent<HTMLButtonElement>, square: Square) {
    if (!interactive) return;
    const piece = bySquare.get(square);
    if (!piece) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { from: square, moved: false, x: event.clientX, y: event.clientY };
  }

  function pointerMove(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current) return;
    if (Math.hypot(event.clientX - current.x, event.clientY - current.y) < 8) return;
    current.moved = true;
    const piece = bySquare.get(current.from);
    if (!piece) return;
    setGhost({ glyph: PIECE[`${piece.color}${piece.type}`], x: event.clientX, y: event.clientY });
  }

  function pointerUp(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    drag.current = null;
    setGhost(null);
    if (!current?.moved) return;
    suppressClick.current = true;
    const element = document.elementFromPoint(event.clientX, event.clientY);
    const square = element?.closest("[data-square]")?.getAttribute("data-square");
    if (square) onDrag(current.from, square as Square);
  }

  const arrowLine = arrow ? lineBetween(arrow.from, arrow.to, flipped) : null;

  return (
    <div className="board" role="grid" aria-label="Chessboard">
      {ranks.map((rank) =>
        files.map((file) => {
          const square = `${file}${rank}` as Square;
          const piece = bySquare.get(square);
          const dark = (FILES.indexOf(file) + Number(rank)) % 2 === 0;
          const classes = [
            "square",
            dark ? "dark" : "light",
            selected === square ? "selected" : "",
            last && (last.from === square || last.to === square) ? "last" : "",
            targets.includes(square) ? (piece ? "capture target" : "target") : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              key={square}
              type="button"
              data-square={square}
              className={classes}
              disabled={!interactive}
              onPointerDown={(event) => pointerDown(event, square)}
              onPointerMove={pointerMove}
              onPointerUp={pointerUp}
              onClick={() => {
                if (suppressClick.current) {
                  suppressClick.current = false;
                  return;
                }
                onPick(square);
              }}
              aria-label={piece ? `${piece.color === "w" ? "White" : "Black"} ${piece.type} on ${square}` : square}
            >
              {file === (flipped ? "h" : "a") ? <span className="coord rank">{rank}</span> : null}
              {rank === (flipped ? "8" : "1") ? <span className="coord file">{file}</span> : null}
              {piece ? <span className="piece">{PIECE[`${piece.color}${piece.type}`]}</span> : null}
            </button>
          );
        }),
      )}
      {arrowLine ? (
        <svg className="arrow-layer" viewBox="0 0 8 8" aria-hidden="true">
          <defs>
            <marker id="arrow-head" markerWidth="2" markerHeight="2" refX="1.2" refY="1" orient="auto">
              <path d="M0,0 L2,1 L0,2 Z" fill="#1f4d2c" />
            </marker>
          </defs>
          <line
            x1={arrowLine.x1}
            y1={arrowLine.y1}
            x2={arrowLine.x2}
            y2={arrowLine.y2}
            stroke="#1f4d2c"
            strokeWidth="0.18"
            markerEnd="url(#arrow-head)"
          />
        </svg>
      ) : null}
      {ghost ? (
        <span className="drag-ghost" style={{ left: ghost.x, top: ghost.y }}>{ghost.glyph}</span>
      ) : null}
    </div>
  );
}

function lineBetween(from: Square, to: Square, flipped: boolean): { x1: number; y1: number; x2: number; y2: number } {
  const start = center(from, flipped);
  const end = center(to, flipped);
  return { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
}

function center(square: Square, flipped: boolean): { x: number; y: number } {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  const x = (flipped ? 7 - file : file) + 0.5;
  const y = (flipped ? rank : 7 - rank) + 0.5;
  return { x, y };
}
