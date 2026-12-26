import type { SVGProps } from "react";

export default function AccuracyStreakIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FEF2F2" stroke="#EF4444" strokeWidth="3" />
      <circle cx="32" cy="32" r="16" fill="#FFFFFF" stroke="#DC2626" strokeWidth="3" />
      <circle cx="32" cy="32" r="10" fill="#FCA5A5" stroke="#DC2626" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="4" fill="#DC2626" />
    </svg>
  );
}
