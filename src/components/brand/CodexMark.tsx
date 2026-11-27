import type { SVGProps } from "react";

export function CodexMark({ className = "", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label="Símbolo do Codex D20"
      className={className}
      {...props}
    >
      <path d="M24 3 41 13v22L24 45 7 35V13L24 3Z" fill="currentColor" opacity=".12" />
      <path d="M24 3 41 13v22L24 45 7 35V13L24 3Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="m24 3 7 14-7 28-7-28 7-14Z" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".8" />
      <path d="m7 13 10 4 7-14 7 14 10-4M7 35l17-7 17 7M17 17l7 11 7-11" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".65" />
      <circle cx="24" cy="25" r="3.6" fill="currentColor" />
      <path d="M24 19v12M18 25h12" stroke="currentColor" strokeWidth="1" opacity=".7" />
    </svg>
  );
}
