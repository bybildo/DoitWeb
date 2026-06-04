import type { SVGProps } from "react";

export default function ArrowShortIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={9}
      height={24}
      fill="none"
      viewBox="0 0 9 24"
      {...props}
    >
      <g clipPath="url(#a)">
        <path
          fill="currentColor"
          d="M8.627 9.716a.433.433 0 0 0-.622 0l-3.63 3.63L.753 9.726a.433.433 0 0 0-.622 0 .433.433 0 0 0 0 .62l3.937 3.938a.44.44 0 0 0 .307.131l.008-.008a.411.411 0 0 0 .307-.131l3.937-3.938a.433.433 0 0 0 0-.62Z"
        />
      </g>
    </svg>
  );
}