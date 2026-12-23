import type { SVGProps } from "react";

export default function SecretPlaceholderIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#1F2937" stroke="#4B5563" strokeWidth="3" />
      <circle cx="32" cy="32" r="22" stroke="#374151" strokeWidth="1.5" strokeDasharray="4 4" />
      <path
        d="M25 25.5C25 21.91 28.13 19 32 19C35.87 19 39 21.91 39 25.5C39 28.4 36.95 30.85 34.12 31.68C32.86 32.05 32 33.19 32 34.5V36"
        stroke="#9CA3AF"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="43.5" r="2.75" fill="#9CA3AF" />
    </svg>
  );
}
