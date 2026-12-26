import type { SVGProps } from "react";

export default function NumberOfLessonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={64}
      height={64}
      viewBox="0 0 64 64"
      fill="none"
      {...props}
    >
      <circle cx="32" cy="32" r="28" fill="#ECFDF5" stroke="#10B981" strokeWidth="3" />
      <rect x="18" y="34" width="28" height="10" rx="2.5" fill="#059669" stroke="#064E3B" strokeWidth="1.8" />
      <rect x="20" y="26" width="24" height="9" rx="2.5" fill="#34D399" stroke="#065F46" strokeWidth="1.8" />
      <rect x="22" y="18" width="20" height="9" rx="2.5" fill="#6EE7B7" stroke="#047857" strokeWidth="1.8" />
      <path d="M27 22.5H37M25 30.5H39M23 39H41" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}
