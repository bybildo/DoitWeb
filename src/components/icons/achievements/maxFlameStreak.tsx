import type { SVGProps } from "react";

export default function MaxFlameStreakIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FFF1F2" stroke="#E11D48" strokeWidth="3" />
      <path
        d="M32 15C34 21 39 24 42 29C45 34 44.5 41.5 39 45.5C35.8 47.8 31.2 48.3 27.2 46.8C21 44.5 18 37.5 21 31C22.2 28.4 24.4 26.6 26.5 25C26.2 28 27.4 30.2 29.5 31C28.8 25.2 29.8 19.6 32 15Z"
        fill="#F97316"
        stroke="#9A3412"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M32 30C33.5 33.5 37 35.5 37 39.5C37 42.5 34.8 45 32 45C29.2 45 27 42.5 27 39.5C27 36.8 28.8 34.8 30.5 33.2C30.8 34.8 31.5 35.8 32.5 36.2C31.8 34.1 31.6 32 32 30Z"
        fill="#FDE047"
      />
    </svg>
  );
}
