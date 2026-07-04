import type { SVGProps } from "react";

export default function PersonIcon(props: SVGProps<SVGSVGElement>) {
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
          d="M12 12a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm0 1.714c-3.719 0-11.143 2.297-11.143 6.857V24h22.286v-3.429c0-4.56-7.424-6.857-11.143-6.857Z"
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