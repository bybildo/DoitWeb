
import type { SVGProps } from "react";

export default function CopyToCollectionIcon(props: SVGProps<SVGSVGElement>) {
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
        d="M7 3.5A2.5 2.5 0 0 1 9.5 1h9A2.5 2.5 0 0 1 21 3.5v12a2.5 2.5 0 0 1-2.5 2.5H17v-2h1.5a.5.5 0 0 0 .5-.5v-12a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5V5H7V3.5Z"
      />
      <path
        fill="currentColor"
        d="M3 7.5A2.5 2.5 0 0 1 5.5 5h9A2.5 2.5 0 0 1 17 7.5v12a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 3 19.5v-12ZM5.5 7a.5.5 0 0 0-.5.5v12a.5.5 0 0 0 .5.5h9a.5.5 0 0 0 .5-.5v-12a.5.5 0 0 0-.5-.5h-9Z"
      />
      <path
        fill="currentColor"
        d="M9 10a1 1 0 0 1 2 0v2h2a1 1 0 0 1 0 2h-2v2a1 1 0 0 1-2 0v-2H7a1 1 0 0 1 0-2h2v-2Z"
      />
    </svg>
  );
}
