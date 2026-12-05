import type { SVGProps } from "react";

export default function LinkIcon(props: SVGProps<SVGSVGElement>) {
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
          fill="currentColor"
          d="M10.402 4.465a5.202 5.202 0 0 1 5.17 4.624h2.008a5.223 5.223 0 1 1 0 10.446h-3.962a5.223 5.223 0 0 1-5.191-4.666H6.399a5.202 5.202 0 0 1 0-10.404h4.003Z"
          opacity={0.2}
        />
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M22.803 14.312A5.223 5.223 0 0 0 17.58 9.09H13.62a5.223 5.223 0 1 0 0 10.446h3.961a5.223 5.223 0 0 0 5.223-5.223Z"
        />
        <path
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M15.604 9.667a5.202 5.202 0 0 0-5.201-5.202H6.399a5.202 5.202 0 1 0 0 10.404h4.004a5.202 5.202 0 0 0 5.201-5.202Z"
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
