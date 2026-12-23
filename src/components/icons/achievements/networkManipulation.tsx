import type { SVGProps } from "react";

export default function NetworkManipulationIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#F3E8FF" stroke="#9333EA" strokeWidth="3" />
      <path
        d="M32 20L20 40H44L32 20Z"
        stroke="#7E22CE"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="20" r="5" fill="#A855F7" stroke="#581C87" strokeWidth="2" />
      <circle cx="20" cy="40" r="5" fill="#A855F7" stroke="#581C87" strokeWidth="2" />
      <circle cx="44" cy="40" r="5" fill="#A855F7" stroke="#581C87" strokeWidth="2" />
      <circle cx="32" cy="34" r="3" fill="#F3E8FF" stroke="#7E22CE" strokeWidth="2" />
    </svg>
  );
}
