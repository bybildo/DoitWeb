import type { SVGProps } from "react";

export default function ReviewLvl2Icon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#F1F5F9" stroke="#64748B" strokeWidth="3" />
      <rect x="19" y="22" width="20" height="23" rx="3" fill="#94A3B8" opacity="0.45" />
      <rect
        x="23"
        y="17"
        width="20"
        height="24"
        rx="3"
        fill="#CBD5E1"
        stroke="#475569"
        strokeWidth="2"
      />
      <path d="M28 24H38M28 29H38M28 34H34" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="32" cy="48" r="6" fill="#475569" />
      <path
        d="M29.8 46.4C29.8 45.2 30.8 44.5 32 44.5C33.2 44.5 34.2 45.2 34.2 46.3C34.2 47.6 32.6 48.2 30.2 50.8H34.4"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
