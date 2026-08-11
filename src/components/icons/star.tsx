import type { SVGProps } from "react";

export default function StarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      fill="none"
      viewBox="0 0 24 24"
      {...props}
    >
      <g clipPath="url(#a)">
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M14.538 8.87a1 1 0 0 0 .853.618l6.71.497-5.144 4.347a1 1 0 0 0-.326 1.003l1.61 6.522-5.714-3.543c-.322-.2-.731-.2-1.054 0L5.76 21.856l1.61-6.521a1 1 0 0 0-.327-1.003L1.897 9.985l6.712-.497a1 1 0 0 0 .853-.619L12 2.646l2.538 6.223Z"
        />
      </g>
      <defs>
        <clipPath id="a">
          <path fill="currentCollor" d="M0 0h24v24H0z" />
        </clipPath>
      </defs>
    </svg>
  );
}
