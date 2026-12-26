import type { SVGProps } from "react";

export default function EarlyBirdDeadlineIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FEF9C3" stroke="#F59E0B" strokeWidth="3" />
      <circle cx="32" cy="33" r="9" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
      <path
        d="M32 18V21M32 45V48M17 33H20M44 33H47M21.4 22.4L23.5 24.5M40.5 41.5L42.6 43.6M42.6 22.4L40.5 24.5M23.5 41.5L21.4 43.6"
        stroke="#D97706"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M28 33L31 36L36.5 30.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
