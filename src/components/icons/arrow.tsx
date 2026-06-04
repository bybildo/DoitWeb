import type { SVGProps } from "react";

export default function ArrowIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      fill="none"
      viewBox="0 0 24 24"
      {...props}
    >
      <path
        fill="currentColor"
        d="m10.361 5.257-6.674 6.709 6.674 6.708a.696.696 0 1 0 .965-.979L6.333 12.66h13.285a.695.695 0 0 0 0-1.389H6.333l4.993-5.035a.695.695 0 0 0-.986-.979h.021Z"
      />
    </svg>
  );
}
