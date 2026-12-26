import type { SVGProps } from "react";

export default function OnlyTitleEditIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#F0FDFA" stroke="#0D9488" strokeWidth="3" />
      <path
        d="M22 41L25.5 31.5L39.5 17.5C40.6 16.4 42.4 16.4 43.5 17.5L46.5 20.5C47.6 21.6 47.6 23.4 46.5 24.5L32.5 38.5L22 41Z"
        fill="#5EEAD4"
        stroke="#0F766E"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M36.5 20.5L43.5 27.5" stroke="#0F766E" strokeWidth="2" />
      <path d="M21 45H41" stroke="#0D9488" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
