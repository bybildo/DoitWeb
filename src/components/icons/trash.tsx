import type { SVGProps } from "react";

export default function TrashIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={14}
      height={17}
      fill="none"
      viewBox="0 0 14 17"
      {...props}
    >
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.4}
        d="m11.95 5.7-.7 6.998c-.106 1.061-.158 1.591-.4 1.992a2.084 2.084 0 0 1-.896.81c-.422.2-.954.2-2.02.2H5.966c-1.066 0-1.599 0-2.021-.2a2.084 2.084 0 0 1-.897-.81c-.24-.4-.293-.93-.4-1.992L1.95 5.7m6.25 5.417V6.95m-2.5 4.167V6.95m-5-3.333h3.846m0 0 .322-2.227c.093-.405.43-.69.816-.69h2.532c.387 0 .722.285.817.69l.321 2.227m-4.808 0h4.808m0 0H13.2"
      />
    </svg>
  );
}
