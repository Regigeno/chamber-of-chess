import { useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Square } from "chess.js";
import { BOTS, GROUPS, botById, type Bot } from "./domain/bots";
import { bookMove } from "./domain/book";
import { openingLines } from "./domain/books";
import { ANNOTATION_NAME, GLYPH, type Annotation } from "./domain/classify";
import { COACHES, coachLine, type CoachId } from "./domain/coaches";
import { buildPgn, downloadText, type PgnMove } from "./domain/pgn";
import { ELO_MAX, ELO_MIN, clampElo } from "./domain/strength";
import { chooseMove } from "./engine/play";
import { reviewWithCerberus, reviewWithStockfish, type ReviewedPly } from "./engine/review";
import { Board } from "./ui/Board";
import { CoachMark } from "./ui/CoachMark";

type Seat = { id: string; elo: number };
type Mode = "human" | "watch";

const BAD = new Set<Annotation>(["inaccuracy", "mistake", "miss", "blunder"]);

export function App() {
  const [mode, setMode] = useState<Mode>("human");
  const [humanColor, setHumanColor] = useState<"w" | "b">("w");
  const [opponentId, setOpponentId] = useState("victor");
  const [whiteId, setWhiteId] = useState("victor");
  const [blackId, setBlackId] = useState("gabe");
  const [whiteElo, setWhiteElo] = useState(1500);
  const [blackElo, setBlackElo] = useState(1500);
  const [opponentElo, setOpponentElo] = useState(1500);
  const [started, setStarted] = useState(false);

  return (
    <div className="app">
      <header className="top">
        <div>
          <div className="eyebrow">Chamber of Chess</div>
          <h1>Choose a seat at the board.</h1>
          <p className="lede">Play a personality, or set two of them against each other. Each one keeps its opening until the position leaves the book.</p>
        </div>
      </header>
      {started ? (
        <Match
          mode={mode}
          humanColor={humanColor}
          white={seat(mode === "human" ? (humanColor === "w" ? "human" : opponentId) : whiteId, mode, whiteElo, opponentElo, humanColor, "w")}
          black={seat(mode === "human" ? (humanColor === "b" ? "human" : opponentId) : blackId, mode, blackElo, opponentElo, humanColor, "b")}
          onLobby={() => setStarted(false)}
        />
      ) : (
        <Lobby
          mode={mode}
          setMode={setMode}
          humanColor={humanColor}
          setHumanColor={setHumanColor}
          opponentId={opponentId}
          setOpponentId={setOpponentId}
          whiteId={whiteId}
          setWhiteId={setWhiteId}
          blackId={blackId}
          setBlackId={setBlackId}
          whiteElo={whiteElo}
          blackElo={blackElo}
          opponentElo={opponentElo}
          setWhiteElo={setWhiteElo}
          setBlackElo={setBlackElo}
          setOpponentElo={setOpponentElo}
          onStart={() => setStarted(true)}
        />
      )}
    </div>
  );
}

function seat(id: string, mode: Mode, watchElo: number, opponentElo: number, humanColor: "w" | "b", color: "w" | "b"): Seat {
  if (mode === "human" && ((color === "w" && humanColor === "w") || (color === "b" && humanColor === "b"))) {
    return { id: "you", elo: 0 };
  }
  const bot = botById(id);
  const elo = bot.adjustable ? (mode === "human" ? opponentElo : watchElo) : bot.elo;
  return { id: bot.id, elo: clampElo(elo) };
}

function Lobby(props: {
  mode: Mode;
  setMode: (mode: Mode) => void;
  humanColor: "w" | "b";
  setHumanColor: (color: "w" | "b") => void;
  opponentId: string;
  setOpponentId: (id: string) => void;
  whiteId: string;
  setWhiteId: (id: string) => void;
  blackId: string;
  setBlackId: (id: string) => void;
  whiteElo: number;
  blackElo: number;
  opponentElo: number;
  setWhiteElo: (elo: number) => void;
  setBlackElo: (elo: number) => void;
  setOpponentElo: (elo: number) => void;
  onStart: () => void;
}) {
  return (
    <section>
      <div className="modes" role="group" aria-label="How to play">
        <button type="button" aria-pressed={props.mode === "human"} onClick={() => props.setMode("human")}>You play</button>
        <button type="button" aria-pressed={props.mode === "watch"} onClick={() => props.setMode("watch")}>Bot vs bot</button>
      </div>
      {props.mode === "human" ? (
        <div className="setup">
          <label>
            Your color
            <select value={props.humanColor} onChange={(event) => props.setHumanColor(event.target.value as "w" | "b")}>
              <option value="w">White</option>
              <option value="b">Black</option>
            </select>
          </label>
          {botById(props.opponentId).adjustable ? (
            <EloSlider label="Engine rating" value={props.opponentElo} onChange={props.setOpponentElo} />
          ) : null}
          <button type="button" className="primary" onClick={props.onStart}>Start game</button>
        </div>
      ) : (
        <div className="setup">
          <BotSelect label="White" value={props.whiteId} onChange={props.setWhiteId} />
          <BotSelect label="Black" value={props.blackId} onChange={props.setBlackId} />
          {botById(props.whiteId).adjustable ? <EloSlider label="White engine" value={props.whiteElo} onChange={props.setWhiteElo} /> : null}
          {botById(props.blackId).adjustable ? <EloSlider label="Black engine" value={props.blackElo} onChange={props.setBlackElo} /> : null}
          <button type="button" className="primary" onClick={props.onStart}>Start game</button>
        </div>
      )}
      {GROUPS.map((group) => (
        <div className="group" key={group}>
          <h2>{group}</h2>
          <div className="cards">
            {BOTS.filter((bot) => bot.group === group).map((bot) => (
              <button
                key={bot.id}
                type="button"
                className={bot.id === (props.mode === "human" ? props.opponentId : props.whiteId) ? "card on" : "card"}
                aria-pressed={bot.id === (props.mode === "human" ? props.opponentId : props.whiteId)}
                onClick={() => {
                  if (props.mode === "human") props.setOpponentId(bot.id);
                  else props.setWhiteId(bot.id);
                }}
              >
                <strong>{bot.name}</strong>
                <span className="elo">{bot.adjustable ? `${ELO_MIN}–${ELO_MAX}` : bot.elo}</span>
                <small>White: {bot.whiteOpening}</small>
                <small>Black: {bot.blackOpening}</small>
                <small>{bot.blurb}</small>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function BotSelect({ label, value, onChange }: { label: string; value: string; onChange: (id: string) => void }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {GROUPS.map((group) => (
          <optgroup key={group} label={group}>
            {BOTS.filter((bot) => bot.group === group).map((bot) => (
              <option key={bot.id} value={bot.id}>{bot.name}</option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

function EloSlider({ label, value, onChange }: { label: string; value: number; onChange: (elo: number) => void }) {
  return (
    <label className="slider">
      {label}: {value}
      <input type="range" min={ELO_MIN} max={ELO_MAX} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function Match({ mode, humanColor, white, black, onLobby }: { mode: Mode; humanColor: "w" | "b"; white: Seat; black: Seat; onLobby: () => void }) {
  const [history, setHistory] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(mode === "human" && humanColor === "b");
  const [selected, setSelected] = useState<Square | null>(null);
  const [promo, setPromo] = useState<{ from: Square; to: Square } | null>(null);
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(false);
  const [resigned, setResigned] = useState<"w" | "b" | null>(null);
  const [review, setReview] = useState<ReviewedPly[] | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const [coach, setCoach] = useState<CoachId>("bobby");
  const [analyzer, setAnalyzer] = useState<"stockfish" | "cerberus">("stockfish");
  const [reviewing, setReviewing] = useState(false);
  const [reviewNote, setReviewNote] = useState("");
  const [cerberusOk, setCerberusOk] = useState<boolean | null>(null);
  const token = useRef(0);

  const shown = useMemo(() => {
    const game = new Chess();
    const upto = focus == null ? history.length : focus;
    for (const san of history.slice(0, upto)) game.move(san);
    return game;
  }, [history, focus]);

  const live = useMemo(() => {
    const game = new Chess();
    for (const san of history) game.move(san);
    return game;
  }, [history]);

  const over = resigned != null || live.isGameOver();
  const turn = live.turn();
  const humanTurn = mode === "human" && !over && focus == null && turn === humanColor;

  useEffect(() => {
    fetch("/api/cerberus")
      .then((response) => response.json() as Promise<{ available: boolean }>)
      .then((body) => setCerberusOk(body.available))
      .catch(() => setCerberusOk(false));
  }, []);

  useEffect(() => {
    if (over || focus != null || reviewing) return;
    if (mode === "human" && turn === humanColor) return;
    if (mode === "watch" && paused && !step) return;
    const mine = ++token.current;
    const fen = live.fen();
    const sans = history;
    const seat = turn === "w" ? white : black;
    const bot = botById(seat.id);
    chooseMove(fen, seat.elo, turn === "w" ? bot.whiteBook : bot.blackBook, sans)
      .then((move) => {
        if (token.current !== mine) return;
        setHistory((current) => (current === sans ? [...current, move.san] : current));
        setStep(false);
        setReview(null);
        setFocus(null);
      })
      .catch(() => {
        if (token.current === mine) setStep(false);
      });
    return () => {
      token.current += 1;
    };
  }, [history, over, paused, step, focus, reviewing, mode, humanColor, turn, white, black, live]);

  function playHuman(from: Square, to: Square, promotion?: "q" | "r" | "b" | "n") {
    const game = new Chess(live.fen());
    const move = game.move({ from, to, promotion });
    if (!move) return;
    setHistory((current) => [...current, move.san]);
    setSelected(null);
    setPromo(null);
    setReview(null);
    setFocus(null);
  }

  function onDrop(from: Square, to: Square) {
    if (!humanTurn || from === to) return;
    const target = live.moves({ square: from, verbose: true }).find((move) => move.to === to);
    if (!target) {
      setSelected(null);
      return;
    }
    if (target.promotion) setPromo({ from, to });
    else playHuman(from, to);
  }

  function onPick(square: Square) {
    if (!humanTurn || promo) return;
    const piece = live.get(square);
    const moves = selected ? live.moves({ square: selected, verbose: true }) : [];
    const target = moves.find((move) => move.to === square);
    if (selected && target) {
      if (target.promotion) setPromo({ from: selected, to: square });
      else playHuman(selected, square);
      return;
    }
    if (piece && piece.color === humanColor) setSelected(square);
    else setSelected(null);
  }

  const targets = selected && humanTurn ? live.moves({ square: selected, verbose: true }).map((move) => move.to) : [];
  const verbose = shown.history({ verbose: true });
  const last = verbose.at(-1);
  const book = bookNote(turn === "w" ? white : black, turn, history, over || focus != null);
  const status = statusText(live, resigned, mode === "watch" && paused);

  async function reviewGame() {
    if (history.length === 0 || reviewing) return;
    setReviewing(true);
    setPaused(true);
    setReviewNote("Reading the game…");
    try {
      const report = (done: number, total: number) => setReviewNote(`${done} of ${total} plies.`);
      const plies = analyzer === "cerberus"
        ? await reviewWithCerberus(history, report)
        : await reviewWithStockfish(history, report);
      if (!plies) {
        setReviewNote("Cerberus is not available on this server. Stockfish 19 can still review the game.");
        return;
      }
      setReview(plies);
      setFocus(history.length);
      setReviewNote(`Reviewed by ${analyzer === "cerberus" ? "Cerberus" : "Stockfish 19"}.`);
    } catch {
      setReviewNote("The review stopped before it finished.");
    } finally {
      setReviewing(false);
    }
  }

  function download() {
    const moves: PgnMove[] = history.map((san, index) => {
      const ply = review?.[index];
      const comment = ply
        ? commentFor(coach, ply, san, index % 2 === 0 ? "w" : "b", mode === "human" ? humanColor : null)
        : undefined;
      return { san, comment };
    });
    const text = buildPgn(
      {
        event: "Chamber of Chess",
        site: "Chamber of Chess",
        date: new Date().toISOString().slice(0, 10).replaceAll("-", "."),
        white: nameOf(white),
        black: nameOf(black),
        whiteElo: white.elo || 0,
        blackElo: black.elo || 0,
        result: resultOf(live, resigned),
      },
      moves,
    );
    downloadText("chamber-of-chess.pgn", text);
  }

  const focusPly = focus == null ? null : review?.[focus - 1] ?? null;
  const focusSan = focus == null ? null : history[focus - 1] ?? null;
  const focusColor = focus != null && focus % 2 === 1 ? "w" : "b";

  return (
    <div className="play">
      <div className="board-wrap">
        <Board
          pieces={shown.board().flatMap((row, rankIndex) =>
            row.flatMap((piece, fileIndex) => {
              if (!piece) return [];
              const file = "abcdefgh"[fileIndex];
              const rank = String(8 - rankIndex);
              return [{ square: `${file}${rank}` as Square, color: piece.color, type: piece.type }];
            }),
          )}
          flipped={flipped}
          selected={selected}
          targets={targets}
          last={last ? { from: last.from, to: last.to } : null}
          arrow={arrowFor(last, focusPly)}
          interactive={humanTurn}
          onPick={onPick}
          onDrag={onDrop}
        />
        {promo ? (
          <div className="promo" role="group" aria-label="Choose a promotion">
            {(["q", "r", "b", "n"] as const).map((piece) => (
              <button key={piece} type="button" onClick={() => playHuman(promo.from, promo.to, piece)}>
                {piece === "q" ? "Queen" : piece === "r" ? "Rook" : piece === "b" ? "Bishop" : "Knight"}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <aside className="side">
        <div className="names">
          <div>
            <strong>White · {nameOf(white)}</strong>
            <span>{white.id === "you" ? "You" : white.elo}</span>
          </div>
          <div>
            <strong>Black · {nameOf(black)}</strong>
            <span>{black.id === "you" ? "You" : black.elo}</span>
          </div>
        </div>
        <p>{status}</p>
        <p className="note">{book}</p>
        {weakOnThisHost(turn === "w" ? white : black, over || focus != null) ? (
          <p className="note">Below 1320, this host plays a random legal move.</p>
        ) : null}
        <ol className="moves">
          {pairMoves(history).map((pair, index) => (
            <li key={index}>
              <span>{index + 1}.</span>
              <MoveButton san={pair.white} ply={index * 2 + 1} review={review} focus={focus} onFocus={setFocus} />
              {pair.black ? <MoveButton san={pair.black} ply={index * 2 + 2} review={review} focus={focus} onFocus={setFocus} /> : <span />}
            </li>
          ))}
        </ol>
        {focusPly && focusSan ? (
          <div className="panel coach-row">
            <CoachMark id={coach} />
            <p className="coach-line">
              {coachLine(
                coach,
                focusPly.annotation,
                focusSan,
                focusPly.bestSan,
                mode === "watch" || (mode === "human" && focusColor === humanColor),
              )}
            </p>
          </div>
        ) : null}
        <div className="review-controls">
          <label>
            Coach
            <select value={coach} onChange={(event) => setCoach(event.target.value as CoachId)}>
              {COACHES.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </label>
          <label>
            Reviewed by
            <select value={analyzer} onChange={(event) => setAnalyzer(event.target.value as "stockfish" | "cerberus")}>
              <option value="stockfish">Stockfish 19</option>
              <option value="cerberus" disabled={cerberusOk === false}>Cerberus{cerberusOk === false ? " (unavailable)" : ""}</option>
            </select>
          </label>
          <button type="button" onClick={reviewGame} disabled={reviewing || history.length === 0}>
            {reviewing ? "Reviewing…" : "Review"}
          </button>
        </div>
        <p className="note">{reviewNote}</p>
        <div className="controls">
          {mode === "watch" ? (
            <>
              <button type="button" onClick={() => { setPaused((value) => !value); setStep(false); }}>{paused ? "Resume" : "Pause"}</button>
              <button type="button" onClick={() => { setPaused(true); setStep(true); }} disabled={!paused || over}>Step</button>
            </>
          ) : (
            <button type="button" onClick={() => setResigned(humanColor)} disabled={over}>Resign</button>
          )}
          <button type="button" onClick={() => setFlipped((value) => !value)}>Flip</button>
          <button type="button" onClick={() => reset(setHistory, setResigned, setReview, setFocus, setSelected, setPromo, token)}>New game</button>
          <button type="button" onClick={download} disabled={history.length === 0}>Download PGN</button>
          <button type="button" onClick={onLobby}>Lobby</button>
        </div>
      </aside>
    </div>
  );
}

function MoveButton({ san, ply, review, focus, onFocus }: { san: string; ply: number; review: ReviewedPly[] | null; focus: number | null; onFocus: (ply: number) => void }) {
  const mark = review?.[ply - 1];
  return (
    <button type="button" className={focus === ply ? "on" : ""} onClick={() => onFocus(ply)}>
      {san}{mark ? ` ${GLYPH[mark.annotation]}` : ""}
    </button>
  );
}

function reset(
  setHistory: (value: string[]) => void,
  setResigned: (value: "w" | "b" | null) => void,
  setReview: (value: ReviewedPly[] | null) => void,
  setFocus: (value: number | null) => void,
  setSelected: (value: Square | null) => void,
  setPromo: (value: { from: Square; to: Square } | null) => void,
  token: { current: number },
) {
  token.current += 1;
  setHistory([]);
  setResigned(null);
  setReview(null);
  setFocus(null);
  setSelected(null);
  setPromo(null);
}

function pairMoves(history: string[]): { white: string; black?: string }[] {
  const pairs: { white: string; black?: string }[] = [];
  for (let i = 0; i < history.length; i += 2) pairs.push({ white: history[i], black: history[i + 1] });
  return pairs;
}

function nameOf(seat: Seat): string {
  if (seat.id === "you") return "You";
  return botById(seat.id).name;
}

function arrowFor(
  last: { from: Square; to: Square; promotion?: string } | undefined,
  ply: ReviewedPly | null,
): { from: Square; to: Square } | null {
  if (!last || !ply?.bestUci) return null;
  const played = `${last.from}${last.to}${last.promotion ?? ""}`;
  if (played === ply.bestUci) return null;
  return { from: ply.bestUci.slice(0, 2) as Square, to: ply.bestUci.slice(2, 4) as Square };
}

function weakOnThisHost(seat: Seat, quiet: boolean): boolean {
  return !quiet && seat.id !== "you" && seat.elo < 1320 && !crossOriginIsolated;
}

function bookNote(seat: Seat, color: "w" | "b", history: string[], quiet: boolean): string | null {
  if (quiet || seat.id === "you") return null;
  const bot: Bot = botById(seat.id);
  const book = color === "w" ? bot.whiteBook : bot.blackBook;
  if (!bookMove(openingLines(book), history)) return "Out of book.";
  if (bot.id === "victor" && color === "b") {
    if (history[0] === "d4") return "In book: Englund Gambit.";
    if (!history[0] || history[0] === "e4") return "In book: Petrov's Defense.";
  }
  return `In book: ${color === "w" ? bot.whiteOpening : bot.blackOpening}.`;
}

function statusText(game: Chess, resigned: "w" | "b" | null, paused: boolean): string {
  if (resigned) return resigned === "w" ? "White resigned." : "Black resigned.";
  if (game.isCheckmate()) return game.turn() === "w" ? "Checkmate. Black wins." : "Checkmate. White wins.";
  if (game.isStalemate()) return "Stalemate.";
  if (game.isThreefoldRepetition()) return "Draw by repetition.";
  if (game.isInsufficientMaterial()) return "Draw by insufficient material.";
  if (game.isDraw()) return "Draw.";
  if (paused) return "Paused.";
  if (game.inCheck()) return game.turn() === "w" ? "White is in check." : "Black is in check.";
  return game.turn() === "w" ? "White to move." : "Black to move.";
}

function resultOf(game: Chess, resigned: "w" | "b" | null): string {
  if (resigned === "w" || (game.isCheckmate() && game.turn() === "w")) return "0-1";
  if (resigned === "b" || (game.isCheckmate() && game.turn() === "b")) return "1-0";
  if (game.isGameOver()) return "1/2-1/2";
  return "*";
}

function commentFor(coach: CoachId, ply: ReviewedPly, san: string, color: "w" | "b", human: "w" | "b" | null): string {
  const insult = human == null || human === color;
  const line = coachLine(coach, ply.annotation, san, ply.bestSan, insult && BAD.has(ply.annotation));
  return `${ANNOTATION_NAME[ply.annotation]} ${GLYPH[ply.annotation]}. ${line}`;
}
