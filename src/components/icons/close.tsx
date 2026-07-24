import type { SVGProps } from "react";

export default function CloseIcon(props: SVGProps<SVGSVGElement>) {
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
        d="M3.663 20.631A12 12 0 1 1 20.337 3.37 12 12 0 0 1 3.663 20.63Zm1.692-1.692A9.606 9.606 0 1 0 18.94 5.355 9.606 9.606 0 0 0 5.355 18.939Zm11.88-10.188-3.396 3.397 3.396 3.396-1.691 1.691-3.396-3.396-3.397 3.396-1.692-1.691 3.397-3.396L7.059 8.75 8.751 7.06l3.397 3.397 3.396-3.397 1.691 1.692Z"
      />
    </svg>
  );
}
