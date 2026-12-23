import type { SVGProps } from "react";

export default function ReviewLvl3Icon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FEF9C3" stroke="#EAB308" strokeWidth="3" />
      <circle cx="32" cy="32" r="23" stroke="#FACC15" strokeWidth="1.5" strokeDasharray="3 3" />
      <rect x="18" y="22" width="20" height="22" rx="3" fill="#FDE047" opacity="0.6" />
      <rect
        x="22"
        y="17"
        width="20"
        height="24"
        rx="3"
        fill="#FACC15"
        stroke="#A16207"
        strokeWidth="2"
      />
      <path
        d="M32 22L33.9 26H38.2L34.7 28.6L36 32.8L32 30.3L28 32.8L29.3 28.6L25.8 26H30.1L32 22Z"
        fill="#FFFFFF"
        stroke="#A16207"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="48" r="6" fill="#CA8A04" />
      <path
        d="M29.8 45.2H34.2L31.8 47.6C33.4 47.6 34.4 48.4 34.4 49.6C34.4 50.8 33.3 51.5 31.8 51.5C30.8 51.5 30 51.1 29.6 50.6"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
