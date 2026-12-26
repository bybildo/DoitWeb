import type { SVGProps } from "react";

export default function WelcomeBackIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FFF7ED" stroke="#EA580C" strokeWidth="3" />
      <path
        d="M21 32C21 25.9249 25.9249 21 32 21C35.8 21 39.15 22.92 41.12 25.85"
        stroke="#C2410C"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M42.5 21V26.5H37"
        stroke="#C2410C"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M43 32C43 38.0751 38.0751 43 32 43C28.2 43 24.85 41.08 22.88 38.15"
        stroke="#F97316"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M21.5 43V37.5H27"
        stroke="#F97316"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="4" fill="#FB923C" stroke="#9A3412" strokeWidth="1.5" />
    </svg>
  );
}
