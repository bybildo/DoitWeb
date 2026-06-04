import type { SVGProps } from "react";

interface BellIconProps extends SVGProps<SVGSVGElement> {
  isActive?: boolean;
}

export default function BellIcon({ isActive = false, ...props } : BellIconProps) {
    return (
        <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <path
                d="M8.55664 21.5C8.70293 21.7533 8.91332 21.9637 9.16668 22.11C9.42003 22.2563 9.70743 22.3333 9.99997 22.3333C10.2925 22.3333 10.5799 22.2563 10.8333 22.11C11.0866 21.9637 11.297 21.7533 11.4433 21.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M2.71833 16.7717C2.60947 16.891 2.53763 17.0394 2.51155 17.1988C2.48547 17.3582 2.50627 17.5217 2.57142 17.6695C2.63658 17.8173 2.74328 17.943 2.87855 18.0312C3.01381 18.1195 3.17182 18.1666 3.33333 18.1667H16.6667C16.8282 18.1667 16.9862 18.1199 17.1216 18.0318C17.2569 17.9437 17.3637 17.8181 17.4291 17.6704C17.4944 17.5227 17.5154 17.3592 17.4895 17.1998C17.4637 17.0404 17.392 16.892 17.2833 16.7725C16.175 15.63 15 14.4158 15 10.6667C15 9.34059 14.4732 8.06882 13.5355 7.13114C12.5979 6.19346 11.3261 5.66667 10 5.66667C8.67392 5.66667 7.40215 6.19346 6.46447 7.13114C5.52679 8.06882 5 9.34059 5 10.6667C5 14.4158 3.82417 15.63 2.71833 16.7717Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round" />
            <path d="M16 4C16 1.79086 17.7909 0 20 0C22.2091 0 24 1.79086 24 4C24 6.20914 22.2091 8 20 8C17.7909 8 16 6.20914 16 4Z"
                fill= {isActive ? "#61D7FF" : "none"} />
        </svg>
    );
}

