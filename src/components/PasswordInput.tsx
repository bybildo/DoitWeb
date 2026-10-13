import { useState } from "react";
import VisibleIcon from "./icons/visible";
import InvisibleIcon from "./icons/invisible";

interface PasswordInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

export default function PasswordInput({
    value,
    onChange,
    placeholder,
    className = "",
    disabled = false,
}: PasswordInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative select-none">
            <input
                type={showPassword ? "text" : "password"}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                disabled={disabled}
                className={`
                    w-full rounded-[0.7cqw]
                    border border-hint/30
                    focus:border-accent/50
                    bg-primary
                    pl-[1cqw] pr-[3cqw] py-[0.7cqw]
                    font-default text-addLesson-small
                    text-text placeholder:text-hint
                    outline-none transition-colors  
                    disabled:opacity-50
                    ${className}
                `}
            />

            <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="
                    absolute right-[0.5cqw] top-1/2 -translate-y-1/2
                    flex items-center justify-center
                    w-[1.8cqw] h-[1.8cqw]
                    rounded-[0.5cqw]
                    text-hint
                    hover:text-accent hover:bg-accent/10
                    transition-colors
                    disabled:pointer-events-none
                    disabled:opacity-50
                "
            >
                {showPassword ? (
                    <VisibleIcon className="w-[1.5cqw] h-[1.5cqw]" />
                ) : (
                    <InvisibleIcon className="w-[1.5cqw] h-[1.5cqw]" />
                )}
            </button>
        </div>
    );
}