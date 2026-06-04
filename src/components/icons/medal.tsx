import type { SVGProps } from "react";

export default function MedalIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      {...props}
    >
      <path
        fill="currentColor"
        d="M12 1a7 7 0 0 1 4.565 12.304l1.412 7.937v.009a1.502 1.502 0 0 1-1.6 1.745 1.5 1.5 0 0 1-.796-.31L12.003 20l-3.585 2.685a1.5 1.5 0 0 1-1.668.111 1.502 1.502 0 0 1-.728-1.544l.002-.01 1.41-7.939A7 7 0 0 1 12 1Zm2.736 13.445A6.976 6.976 0 0 1 12 15a6.977 6.977 0 0 1-2.738-.556l-1.047 5.893 2.59-1.94h.002a2 2 0 0 1 2.393 0h.002l2.581 1.938-1.047-5.891ZM12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z"
      />
    </svg>
  );
}



