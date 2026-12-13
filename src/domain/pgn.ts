export type PgnMove = {
  san: string;
  comment?: string;
};

export type PgnHeaders = {
  event: string;
  site: string;
  date: string;
  white: string;
  black: string;
  whiteElo: number;
  blackElo: number;
  result: string;
};

function tag(name: string, value: string): string {
  return `[${name} "${value.replaceAll('"', "")}"]`;
}

export function buildPgn(headers: PgnHeaders, moves: PgnMove[]): string {
  const head = [
    tag("Event", headers.event),
    tag("Site", headers.site),
    tag("Date", headers.date),
    tag("White", headers.white),
    tag("Black", headers.black),
    tag("WhiteElo", String(headers.whiteElo)),
    tag("BlackElo", String(headers.blackElo)),
    tag("Result", headers.result),
  ].join("\n");

  const body: string[] = [];
  moves.forEach((move, index) => {
    if (index % 2 === 0) body.push(`${index / 2 + 1}.`);
    body.push(move.san);
    if (move.comment) body.push(`{${move.comment.replaceAll("}", "")}}`);
  });
  body.push(headers.result);
  const wrapped: string[] = [];
  let line = "";
  for (const token of body) {
    const next = line ? `${line} ${token}` : token;
    if (next.length > 80) {
      if (line) wrapped.push(line);
      line = token;
    } else {
      line = next;
    }
  }
  if (line) wrapped.push(line);
  return `${head}\n\n${wrapped.join("\n")}\n`;
}

export function downloadText(filename: string, text: string): void {
  const blob = new Blob([text], { type: "application/x-chess-pgn" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
