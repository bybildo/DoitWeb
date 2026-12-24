import type { SVGProps } from "react";

export default function AudioObsessedIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FCE7F3" stroke="#DB2777" strokeWidth="3" />
      <path
        d="M20 34V31C20 24.3726 25.3726 19 32 19C38.6274 19 44 24.3726 44 31V34"
        stroke="#9D174D"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="17" y="32" width="7" height="12" rx="3.5" fill="#F472B6" stroke="#9D174D" strokeWidth="2" />
      <rect x="40" y="32" width="7" height="12" rx="3.5" fill="#F472B6" stroke="#9D174D" strokeWidth="2" />
      <path
        d="M28 35V39M32 32V42M36 35V39"
        stroke="#BE185D"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
