import type { SVGProps } from "react";

export default function CrossIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      fill="none"
      viewBox="0 0 24 24"
      {...props}
    >
      <rect width={24} height={24} fill="currentColor" rx={12} />
      <path
        className="fill-primary"
        d="M15.57 7.254a.832.832 0 1 1 1.176 1.176L13.176 12l3.57 3.57a.831.831 0 0 1-1.176 1.176L12 13.176l-3.57 3.57a.832.832 0 1 1-1.176-1.176l3.57-3.57-3.57-3.57A.831.831 0 1 1 8.43 7.254l3.57 3.57 3.57-3.57Z"
      />
    </svg>
  );
}
