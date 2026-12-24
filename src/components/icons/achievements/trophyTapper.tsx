import type { SVGProps } from "react";

export default function TrophyTapperIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
      <path
        d="M23 20H41V29C41 33.9706 36.9706 38 32 38C27.0294 38 23 33.9706 23 29V20Z"
        fill="#FBBF24"
        stroke="#92400E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M23 23H18.5C18.5 27.5 20.5 30 23 30M41 23H45.5C45.5 27.5 43.5 30 41 30"
        stroke="#92400E"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M32 38V44M26 44H38" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="43" cy="18" r="3" fill="#F59E0B" opacity="0.6" />
      <path d="M43 12V14M49 18H47M47.2 13.8L45.8 15.2" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
