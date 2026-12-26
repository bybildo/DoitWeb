import type { SVGProps } from "react";

export default function OverchargedEnergyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FEFCE8" stroke="#EAB308" strokeWidth="3" />
      <path
        d="M35 15L20 35H31L29 49L44 29H33L35 15Z"
        fill="#FACC15"
        stroke="#A16207"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
