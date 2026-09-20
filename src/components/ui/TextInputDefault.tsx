import type { ComponentType, ReactNode, SVGProps } from "react";

type Props = {
    className?: string,
    leftIconClassName?: string,
    placeholder?: string,
    value?: string,
    onChange?: (value: string) => void,
    icon?: ComponentType<SVGProps<SVGSVGElement>>,
    type?: "shadow" | "outline",
    children?: ReactNode;
    onFocus?: () => void;
    onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
}

export default function TextInputDefault({ className, leftIconClassName, children, placeholder, value = "", onChange = () => { }, onFocus = () => { }, onKeyDown = () => { },
    icon: Icon, type = "shadow" }: Props) {
    return (
        <div className={`relative rounded-[0.7vw] bg-primary text-text p-[0.7vw] gap-[0.4vw]
        transition-[box-shadow] duration-200 flex items-center ${type === "shadow" ? "shadow-default hover:shadow-default/20 focus-within:shadow-default/25" : ""}
        ${type === "outline" ? "outline-[0.2cqw] outline-hint/30" : ""} ${className}`}>
            {Icon && <Icon className={`${leftIconClassName || "w-auto h-[1.1cqw]"} text-hint/85 shrink-0`} />}
            <input
                type="text"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={onFocus}
                onKeyDown={onKeyDown}
                className="w-full outline-none bg-transparent text-default caret-text/40 placeholder:text-hint/90"
            />
            {children}
        </div>
    );
}       