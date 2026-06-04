import type { SVGProps } from "react";

export default function MoveIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
    xmlns="http://www.w3.org/2000/svg"
    width={7}
    height={12}
    fill="none"
    viewBox="0 0 7 12"
    {...props}
  >
    <g clipPath="url(#a)">
      <path
        fill="currentColor"
        d="M1.317 8.703a1.317 1.317 0 1 1 0 2.635 1.317 1.317 0 0 1 0-2.635Zm4.3 0a1.317 1.317 0 1 1 0 2.635 1.317 1.317 0 0 1 0-2.635Zm-4.3-4.351a1.318 1.318 0 1 1 0 2.635 1.318 1.318 0 0 1 0-2.635Zm4.3 0c.72 0 1.306 1.293 1.317 1.317 0 0-.59 1.317-1.318 1.317a1.318 1.318 0 1 1 0-2.634ZM1.33 0a1.318 1.318 0 1 1 0 2.635A1.318 1.318 0 0 1 1.33 0Zm4.352 0a1.318 1.318 0 1 1 0 2.637 1.318 1.318 0 0 1 0-2.637Z"
      />
    </g>
    <defs>
      <clipPath id="a">
        <path fill="currentColor" d="M0 0h7v11.338H0z" />
      </clipPath>
    </defs>
  </svg>
  );
}
