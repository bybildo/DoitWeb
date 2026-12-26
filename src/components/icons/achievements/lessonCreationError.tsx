import type { SVGProps } from "react";

export default function LessonCreationErrorIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#FEF2F2" stroke="#DC2626" strokeWidth="3" />
      <path
        d="M32 18L47 44H17L32 18Z"
        fill="#F87171"
        stroke="#991B1B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M32 27V35" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="32" cy="39.5" r="1.9" fill="#FFFFFF" />
    </svg>
  );
}
