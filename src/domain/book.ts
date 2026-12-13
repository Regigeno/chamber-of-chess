export function isBookReply(
  lines: readonly (readonly string[])[],
  history: readonly string[],
  san: string,
): boolean {
  return lines.some(
    (line) =>
      line.length > history.length &&
      history.every((move, index) => move === line[index]) &&
      line[history.length] === san,
  );
}

/** Next book move when `history` is a prefix of a line, otherwise null. */
export function bookMove(lines: readonly (readonly string[])[], history: readonly string[]): string | null {
  for (const line of lines) {
    if (history.length >= line.length) continue;
    let matches = true;
    for (let i = 0; i < history.length; i += 1) {
      if (history[i] !== line[i]) {
        matches = false;
        break;
      }
    }
    if (matches) return line[history.length];
  }
  return null;
}
