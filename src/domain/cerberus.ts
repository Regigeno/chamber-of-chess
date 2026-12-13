export type CerberusHead = "patricia" | "velvet-risky" | "velvet-normal";

/** Cerberus 21124081r81: Patricia 4 at 22+ pieces, Velvet Risky at 13–21, Velvet Normal at 12 or fewer. */
export function cerberusHead(pieceCount: number): CerberusHead {
  if (pieceCount >= 22) return "patricia";
  if (pieceCount >= 13) return "velvet-risky";
  return "velvet-normal";
}
