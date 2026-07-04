import type { SVGProps } from "react";

export default function CalendarIcon(props: SVGProps<SVGSVGElement>) {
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
          d="M8.557 1.787h6.887V.69h2.5v1.097h2.27a3.597 3.597 0 0 1 3.596 3.596v14.08a3.597 3.597 0 0 1-3.597 3.597H3.787A3.597 3.597 0 0 1 .19 19.463V5.383a3.597 3.597 0 0 1 3.597-3.596h2.27V.69h2.5v1.097ZM2.69 10.154v9.31c0 .605.491 1.096 1.097 1.096h16.426c.606 0 1.097-.491 1.097-1.097v-9.31H2.69Zm1.097-5.867c-.606 0-1.097.49-1.097 1.096v2.27h18.62v-2.27c0-.605-.491-1.096-1.097-1.096h-2.27v1.096h-2.5V4.287H8.558v1.096h-2.5V4.287h-2.27Z"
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
