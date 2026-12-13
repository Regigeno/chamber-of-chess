type Props = { color: "w" | "b"; type: string };

export function PieceGlyph({ color, type }: Props) {
  const fill = color === "w" ? "#fff6e4" : "#140e0b";
  const stroke = color === "w" ? "#2a1c14" : "#e7d3ae";
  return (
    <svg className="piece-svg" viewBox="0 0 40 40" aria-hidden="true">
      <g fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round">
        {shape(type)}
      </g>
    </svg>
  );
}

function shape(type: string) {
  if (type === "k") {
    return (
      <>
        <path d="M20 6 v6 M17 9 h6" />
        <path d="M14 16 h12 l-1.5 4 h-9 z" />
        <path d="M13 22 h14 l-2 10 h-10 z" />
        <path d="M11 34 h18 v2.5 h-18 z" />
      </>
    );
  }
  if (type === "q") {
    return (
      <>
        <circle cx="12" cy="10" r="1.6" />
        <circle cx="20" cy="7" r="1.6" />
        <circle cx="28" cy="10" r="1.6" />
        <path d="M12 12 L16 18 h8 L28 12 L26 22 h-12 z" />
        <path d="M14 24 h12 l-1.5 8 h-9 z" />
        <path d="M11 34 h18 v2.5 h-18 z" />
      </>
    );
  }
  if (type === "r") {
    return (
      <>
        <path d="M12 8 h4 v3 h3 v-3 h3 v3 h3 v-3 h3 v8 h-16 z" />
        <path d="M14 16 h12 l-1 6 h-10 z" />
        <path d="M13 24 h14 l-1 8 h-12 z" />
        <path d="M11 34 h18 v2.5 h-18 z" />
      </>
    );
  }
  if (type === "b") {
    return (
      <>
        <circle cx="20" cy="9" r="2.2" />
        <path d="M20 12 L26 22 h-12 z" />
        <path d="M16 20 h8" />
        <path d="M15 24 h10 l-1.2 8 h-7.6 z" />
        <path d="M11 34 h18 v2.5 h-18 z" />
      </>
    );
  }
  if (type === "n") {
    return (
      <>
        <path d="M24 34 h-12 l1-8 3 1 1-6 -6 3 2-5 4-6 2 2 3-4 4 3 -2 5 3 2 -2 6 4 1 z" />
        <circle cx="22" cy="14" r="0.8" fill="#2a1c14" stroke="none" />
      </>
    );
  }
  return (
    <>
      <circle cx="20" cy="16" r="6" />
      <path d="M14 24 h12 l-1 8 h-10 z" />
      <path d="M12 34 h16 v2.5 h-16 z" />
    </>
  );
}
