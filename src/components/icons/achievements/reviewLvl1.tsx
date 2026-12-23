import type { SVGProps } from "react";

export default function ReviewLvl1Icon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FEF3C7" stroke="#B45309" strokeWidth="3" />
      <rect x="20" y="21" width="20" height="24" rx="3" fill="#D97706" opacity="0.35" />
      <rect
        x="24"
        y="17"
        width="20"
        height="24"
        rx="3"
        fill="#F59E0B"
        stroke="#92400E"
        strokeWidth="2"
      />
      <path d="M29 25H39M29 30H36" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="48" r="6" fill="#B45309" />
      <path d="M32 44.8V51.2M30 46.5L32 44.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
