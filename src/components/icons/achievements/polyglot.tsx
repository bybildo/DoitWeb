import type { SVGProps } from "react";

export default function PolyglotIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3" />
      <circle cx="32" cy="32" r="15" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="2.2" />
      <ellipse cx="32" cy="32" rx="7" ry="15" stroke="#1D4ED8" strokeWidth="2" />
      <path d="M17.5 32H46.5" stroke="#1D4ED8" strokeWidth="2" />
      <path d="M20.5 24.5H43.5M20.5 39.5H43.5" stroke="#1D4ED8" strokeWidth="1.6" />
    </svg>
  );
}
