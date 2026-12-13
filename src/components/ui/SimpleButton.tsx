import type { ReactNode } from "react";

type Props = {
    className?: string;
    onClick?: () => void;
    children?: ReactNode;
    type?: "shadow" | "outline";
    buttonType?: "button" | "submit" | "reset";
};

export default function SimpleButton({
    className = "",
    onClick,
    children,
    type = "shadow",
    buttonType = "button",
}: Props) {
    return (
        <button
            type={buttonType}
            onClick={onClick}
            className={`px-[1.7cqw] flex flex-row items-center justify-center cursor-pointer
                transition-all duration-200 active:scale-[0.97] select-none
                ${type === "shadow" ? "shadow-default hover:shadow-default/25 text-text" : ""}
                ${type === "outline" ? "outline-[0.2cqw] outline-accent/15 bg-accent/5 hover:bg-accent/10 hover:outline-accent/30 text-accent" : ""}
                ${className}`}
        >
            {children}
        </button>
    );
}