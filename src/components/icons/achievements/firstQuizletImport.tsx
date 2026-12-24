import type { SVGProps } from "react";

export default function FirstQuizletImportIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#ECFEFF" stroke="#0891B2" strokeWidth="3" />
      <rect
        x="19"
        y="22"
        width="26"
        height="22"
        rx="4"
        fill="#67E8F9"
        stroke="#0E7490"
        strokeWidth="2"
      />
      <path
        d="M32 16V33M32 33L26.5 27.5M32 33L37.5 27.5"
        stroke="#155E75"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 38H39"
        stroke="#0E7490"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
