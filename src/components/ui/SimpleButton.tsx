import type { ReactNode } from "react";

type Props = {
    className?: string;
    onClick?: () => void;
    children?: ReactNode;
    type?: "shadow" | "outline";
};

export default function SimpleButton({ className, onClick, children, type = "shadow" }: Props) {
    return (
        <button className={`px-[1.7cqw] flex flex-row items-center
            transition-[transform] duration-200 active:scale-[0.97] select-none
            ${type === "shadow" ? "transition-shadow duration-200 shadow-default hover:shadow-default/25 text-text" : ""}
            ${type === "outline" ? "outline-[0.2cqw] outline-accent/15 bg-accent/3 text-accent" : ""}
            ${className}`} onClick={onClick}>
            {children}
        </button>
    )
}