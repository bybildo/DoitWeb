import type { SVGProps } from "react";

export default function OverdueReviewIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FFF7ED" stroke="#D97706" strokeWidth="3" />
      <circle cx="32" cy="33" r="14" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
      <path d="M32 25V33L37.5 36.5" stroke="#92400E" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 16H37" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 16V19" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
