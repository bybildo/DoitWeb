import type { SVGProps } from "react";

export default function DuplicateLessonTitleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="3" />
      <rect x="20" y="23" width="18" height="22" rx="3" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="2" />
      <rect x="26" y="17" width="18" height="22" rx="3" fill="#A78BFA" stroke="#4C1D95" strokeWidth="2" />
      <path d="M30 24H40M30 29H40M30 34H36" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
