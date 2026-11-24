import type { SVGProps } from "react";

export default function PlusIcon(props: SVGProps<SVGSVGElement>) {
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
                d="M11 6a1.25 1.25 0 0 1 2.5 0v4.75h4.75a1.25 1.25 0 1 1 0 2.5H13.5V18a1.25 1.25 0 1 1-2.5 0v-4.75H6.25a1.25 1.25 0 1 1 0-2.5H11V6Z"
            />
        </svg>
    );
}