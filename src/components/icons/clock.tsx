import type { SVGProps } from "react";

export default function ClockIcon(props: SVGProps<SVGSVGElement>) {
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
          d="M12 .213C18.508.213 23.787 5.49 23.787 12c0 6.509-5.278 11.787-11.787 11.787C5.49 23.787.213 18.509.212 12 .213 5.49 5.49.213 12 .212Zm0 2.5a9.287 9.287 0 1 0 0 18.574 9.287 9.287 0 0 0 0-18.574Zm1.25 8.769 3.147 3.146-.885.884-.884.884-3.511-3.513-.367-.366v-5.2h2.5v4.165Z"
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
