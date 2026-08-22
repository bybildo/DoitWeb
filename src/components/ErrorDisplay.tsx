import type { InformationOutput } from "@app-types/types";
import { useEffect, useRef, useState } from "react";
import CrossIcon from "./icons/cross";

const ANIMATION_MS = 250;

type Props = {
    className?: string;
    elementClassName?: string;
    errors: InformationOutput[];
    removeError: (id: string) => void;
    translateFunc?: (message: string) => string;
    timeout?: number;
};

type ErrorToastProps = {
    className?: string;
    error: InformationOutput;
    zIndex: number;
    timeout: number;
    onRemove: (id: string) => void;
    translateFunc?: (message: string) => string;
};

export default function ErrorDisplay({ className, elementClassName, errors, removeError, translateFunc, timeout = 3000 }: Props) {
    return (
        <div className={`fixed flex flex-col z-100 items-center
            p-[1cqw] top-0 left-1/2 translate-x-[-50%]
            select-none text-text text-[1.1cqw]
            ${className}`}>
            {errors.map((error, index) => (
                <ErrorToast
                    key={error.id}
                    className={elementClassName}
                    error={error}
                    zIndex={errors.length - index}
                    timeout={timeout}
                    onRemove={removeError}
                    translateFunc={translateFunc}
                />
            ))}
        </div>
    );
}

function ErrorToast({ className, error, zIndex, timeout, onRemove, translateFunc }: ErrorToastProps) {
    const [visible, setVisible] = useState(false);
    const [exiting, setExiting] = useState(false);
    const onRemoveRef = useRef(onRemove);
    onRemoveRef.current = onRemove;

    const expanded = visible && !exiting;

    useEffect(() => {
        const frame = requestAnimationFrame(() => setVisible(true));
        const hideTimer = setTimeout(() => setExiting(true), timeout);

        return () => {
            cancelAnimationFrame(frame);
            clearTimeout(hideTimer);
        };
    }, [timeout]);

    useEffect(() => {
        if (!exiting) return;

        const removeTimer = setTimeout(() => onRemoveRef.current(error.id), ANIMATION_MS);
        return () => clearTimeout(removeTimer);
    }, [exiting, error.id]);

    return (
        <div
            style={{ zIndex }}
            className={`
                relative grid w-full justify-items-center
                transition-[grid-template-rows,margin-bottom] duration-[250ms] ease-out
                ${expanded ? "grid-rows-[1fr] mb-[0.6cqw]" : "grid-rows-[0fr] mb-0"}
            `}
        >
            <div className="min-h-0">
                <div className={`w-auto flex flex-row justify-center bg-primary shadow-default
                        py-[0.2cqw] px-[0.6cqw] rounded-[0.4cqw] gap-[0.3cqw]
                        origin-top
                        transition-[scale,translate] duration-[250ms] ease-out
                        ${expanded
                        ? "scale-100 translate-y-0"
                        : "scale-[0.7] -translate-y-[7vh]"}
                        ${className ?? ""}`}>
                    <CrossIcon className="w-auto h-[1.1cqw] self-center text-error " />
                    <p className="h-full font-default">
                        {translateFunc ? translateFunc(error.message) : error.message}
                    </p>
                </div>
            </div>
        </div>
    );
}
