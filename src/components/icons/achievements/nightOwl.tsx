import type { SVGProps } from "react";

export default function NightOwlIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#1E1B4B" stroke="#6366F1" strokeWidth="3" />
      <path
        d="M36 18C28.268 18 22 24.268 22 32C22 39.732 28.268 46 36 46C39.2 46 42.14 44.92 44.5 43.1C37.9 42.3 32.8 36.7 32.8 29.9C32.8 24.9 35.6 20.5 39.7 18.4C38.5 18.14 37.27 18 36 18Z"
        fill="#FDE047"
        stroke="#CA8A04"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="43" cy="24" r="2" fill="#FEF9C3" />
      <circle cx="47" cy="31" r="1.5" fill="#FEF9C3" />
      <circle cx="39" cy="18" r="1" fill="#FEF9C3" />
    </svg>
  );
}
