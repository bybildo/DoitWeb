import type { SVGProps } from "react";

export default function CardsSetIcon(props: SVGProps<SVGSVGElement>) {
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
        d="M10.764 1.085c-.299 0-.597.069-.885.172L1.423 4.761A2.291 2.291 0 0 0 .17 7.75l5.7 13.73a2.299 2.299 0 0 0 2.08 1.437c.298 0 .608-.035.907-.173l8.468-3.504a2.32 2.32 0 0 0 1.413-2.068 2.61 2.61 0 0 0-.15-.92l-5.744-13.73a2.24 2.24 0 0 0-2.08-1.436Zm3.999 0 3.964 9.594V3.383a2.298 2.298 0 0 0-2.298-2.298m4.607 1.77v10.374l2.792-6.733a2.286 2.286 0 0 0-1.252-2.987m-11.812-.16 5.722 13.81-8.49 3.516-5.723-13.8"
      />
    </svg>
  );
}
