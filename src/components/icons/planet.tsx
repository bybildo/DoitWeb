import type { SVGProps } from "react";

export default function PlanetIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 15 15"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M7.33341 14C11.0153 14 14.0001 11.0152 14.0001 7.33332C14.0001 3.65142 11.0153 0.666656 7.33341 0.666656C3.65152 0.666656 0.666748 3.65142 0.666748 7.33332C0.666748 11.0152 3.65152 14 7.33341 14Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round" />

      <path
        d="M7.33341 0.666656C5.62157 2.46409 4.66675 4.85115 4.66675 7.33332C4.66675 9.8155 5.62157 12.2026 7.33341 14C9.04526 12.2026 10.0001 9.8155 10.0001 7.33332C10.0001 4.85115 9.04526 2.46409 7.33341 0.666656Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M0.666748 7.33331H14.0001"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
