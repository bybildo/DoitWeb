import type { SVGProps } from "react";

export default function ReviewIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
      <rect x="19" y="21" width="21" height="26" rx="3" fill="#F59E0B" opacity="0.4" />
      <rect
        x="24"
        y="17"
        width="21"
        height="26"
        rx="3"
        fill="#FBBF24"
        stroke="#92400E"
        strokeWidth="2"
      />
      <path
        d="M29 25H40M29 30H40M29 35H36"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
