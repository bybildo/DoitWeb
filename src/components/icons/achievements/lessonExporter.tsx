import type { SVGProps } from "react";

export default function LessonExporterIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#F0F9FF" stroke="#0284C7" strokeWidth="3" />
      <rect
        x="19"
        y="25"
        width="26"
        height="19"
        rx="4"
        fill="#38BDF8"
        stroke="#0369A1"
        strokeWidth="2"
      />
      <path
        d="M32 34V17M32 17L26.5 22.5M32 17L37.5 22.5"
        stroke="#075985"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M25 39H39" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
