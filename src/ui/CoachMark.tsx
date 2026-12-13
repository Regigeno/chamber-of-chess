import type { CoachId } from "../domain/coaches";

export function CoachMark({ id }: { id: CoachId }) {
  if (id === "bobby") {
    return (
      <svg className="coach-art" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="18" y="14" width="28" height="22" fill="none" stroke="#24170f" strokeWidth="2" />
        <rect x="24" y="8" width="16" height="6" fill="#24170f" />
        <circle cx="27" cy="24" r="2" fill="#24170f" />
        <circle cx="37" cy="24" r="2" fill="#24170f" />
        <path d="M26 30h12" stroke="#24170f" strokeWidth="2" />
        <path d="M22 36h20v12H22z" fill="none" stroke="#24170f" strokeWidth="2" />
        <path d="M22 42h20" stroke="#24170f" strokeWidth="2" />
      </svg>
    );
  }
  if (id === "solas") {
    return (
      <svg className="coach-art" viewBox="0 0 64 64" aria-hidden="true">
        <polygon points="32,6 54,20 54,44 32,58 10,44 10,20" fill="#8d2f24" />
      </svg>
    );
  }
  if (id === "grook") {
    return (
      <svg className="coach-art" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M14 18h8v8h6V14h8v12h6V18h8v30H14z" fill="#8a5a32" />
        <rect x="14" y="48" width="36" height="6" fill="#6d4324" />
      </svg>
    );
  }
  if (id === "gpt") {
    return (
      <svg className="coach-art" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="10" y="14" width="44" height="32" fill="none" stroke="#24170f" strokeWidth="2" />
        <path d="M18 26h28M18 34h18" stroke="#24170f" strokeWidth="2" />
        <circle cx="48" cy="48" r="6" fill="#24170f" />
      </svg>
    );
  }
  if (id === "rocky") {
    return (
      <svg className="coach-art" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M12 40l8-16 10 6 8-14 14 18 2 16H12z" fill="#8d8478" stroke="#24170f" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg className="coach-art" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M20 16h24l4 10H16z" fill="none" stroke="#24170f" strokeWidth="2" />
      <rect x="18" y="26" width="28" height="26" fill="#c2b59b" stroke="#24170f" strokeWidth="2" />
      <path d="M24 34h16M24 40h10" stroke="#24170f" strokeWidth="2" />
    </svg>
  );
}
