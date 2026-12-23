import type { SVGProps } from "react";

export default function FirstLessonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="3" />
      <path
        d="M18 22C18 20.8954 18.8954 20 20 20H28C30.2091 20 32 21.7909 32 24V44C32 42.3431 30.6569 41 29 41H20C18.8954 41 18 40.1046 18 39V22Z"
        fill="#60A5FA"
        stroke="#1D4ED8"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M46 22C46 20.8954 45.1046 20 44 20H36C33.7909 20 32 21.7909 32 24V44C32 42.3431 33.3431 41 35 41H44C45.1046 41 46 40.1046 46 39V22Z"
        fill="#93C5FD"
        stroke="#1D4ED8"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="20" r="6" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
      <path d="M44 17V23M41 20H47" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
