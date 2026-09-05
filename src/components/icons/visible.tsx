import type { SVGProps } from "react";

export default function VisibleIcon(props: SVGProps<SVGSVGElement>) {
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
        d="M12 5.455C4.569 5.455 0 12 0 12s4.569 6.546 12 6.546S24 12 24 12s-4.569-6.545-12-6.545Zm0 10.909c-4.301 0-7.556-2.71-9.14-4.364 1.134-1.184 3.121-2.899 5.73-3.784a4.32 4.32 0 0 0 .324 5.779 4.364 4.364 0 0 0 7.45-3.086 4.32 4.32 0 0 0-.955-2.693c2.61.886 4.6 2.602 5.732 3.784-1.587 1.656-4.84 4.364-9.141 4.364Z"
      />
    </svg>
  );
}
