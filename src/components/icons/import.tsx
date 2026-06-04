import type { SVGProps } from "react";

export default function ImportIcon(props: SVGProps<SVGSVGElement>) {
  return (
   <svg
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={24}
    fill="none"
    viewBox="0 0 16 24"
    {...props}
  >
    <path
      fill="currentColor"
      d="M13.667 13.333A.667.667 0 0 0 13 14v2.667a.666.666 0 0 1-.667.666H3a.667.667 0 0 1-.667-.666V14A.667.667 0 1 0 1 14v2.667a2 2 0 0 0 2 2h9.333a2 2 0 0 0 2-2V14a.667.667 0 0 0-.666-.667Zm-6.474 1.14a.67.67 0 0 0 .22.14.628.628 0 0 0 .507 0 .67.67 0 0 0 .22-.14l2.667-2.666a.67.67 0 0 0-.947-.947l-1.527 1.533V6A.667.667 0 1 0 7 6v6.393L5.473 10.86a.671.671 0 0 0-1.091.217.67.67 0 0 0 .145.73l2.666 2.666Z"
    />
  </svg>
  );
}

