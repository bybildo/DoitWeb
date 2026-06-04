import type { SVGProps } from "react";

export default function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={13}
      height={24}
      fill="none"
      viewBox="0 0 13 24"
      {...props}
    >
      <path stroke="currentColor" strokeWidth={1.5} d="m.538 12 3.883 4 7.117-8" />
    </svg>
  );
}
