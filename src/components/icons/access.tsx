import type { SVGProps } from "react";

export default function AccessIcon(props: SVGProps<SVGSVGElement>) {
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
          d="M11.511 1.25a8.152 8.152 0 0 1 12.437 5.982 8.15 8.15 0 0 1-10.168 8.8l-1.073 1.074a1.001 1.001 0 0 1-.707.293h-1.785l-1.614 1.614V20.8c0 .265-.106.52-.293.707l-2.2 2.2A1.002 1.002 0 0 1 5.4 24H1a1 1 0 0 1-1-1v-4.4c0-.266.105-.52.292-.708l7.675-7.665a8.152 8.152 0 0 1 3.543-8.976Zm5.024.789a6.153 6.153 0 0 0-6.49 4.08 6.152 6.152 0 0 0 0 4.062c.126.363.034.767-.238 1.038L2 19.014V22h2.987L6.6 20.385V18.6c0-.265.106-.52.293-.707l2.2-2.2c.187-.188.442-.293.707-.293h1.785l1.203-1.203a1 1 0 0 1 1.037-.237 6.153 6.153 0 0 0 7.234-2.541 6.15 6.15 0 0 0-4.524-9.38Zm.832 2.596a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z"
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
