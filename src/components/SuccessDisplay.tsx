import type { InformationOutput } from "@app-types/types";
import { useEffect, useRef, useState } from "react";
import DoneIcon from "./icons/done";

const ANIMATION_MS = 250;

type Props = {
    className?: string;
    elementClassName?: string;
    successes: InformationOutput[];
    removeSuccess: (id: string) => void;
    translateFunc?: (message: string) => string;
    timeout?: number;
};

type SuccessToastProps = {
    className?: string;
    success: InformationOutput;
    zIndex: number;
    timeout: number;
    onRemove: (id: string) => void;
    translateFunc?: (message: string) => string;
};

export default function SuccessDisplay({
    className,
    elementClassName,
    successes,
    removeSuccess,
    translateFunc,
    timeout = 3000,
}: Props) {
    return (
        <div
            className={`fixed flex flex-col z-100 items-center
                p-[1cqw] top-0 left-1/2 translate-x-[-50%]
                select-none text-text text-[1.1cqw]
                ${className}`}
        >
            {successes.map((success, index) => (
                <SuccessToast
                    key={success.id}
                    className={elementClassName}
                    success={success}
                    zIndex={successes.length - index}
                    timeout={timeout}
                    onRemove={removeSuccess}
                    translateFunc={translateFunc}
                />
            ))}
        </div>
    );
}

function SuccessToast({
    className,
    success,
    zIndex,
    timeout,
    onRemove,
    translateFunc,
}: SuccessToastProps) {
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

        const removeTimer = setTimeout(
            () => onRemoveRef.current(success.id),
            ANIMATION_MS
        );

        return () => clearTimeout(removeTimer);
    }, [exiting, success.id]);

    return (
        <div
            style={{ zIndex }}
            className={`
                relative grid w-full justify-items-center
                transition-[grid-template-rows,margin-bottom] duration-[250ms] ease-out
                ${expanded
                    ? "grid-rows-[1fr] mb-[0.6cqw]"
                    : "grid-rows-[0fr] mb-0"}
            `}
        >
            <div className="min-h-0">
                <div
                    className={`
                        w-auto flex flex-row justify-center
                        bg-primary shadow-default
                        py-[0.2cqw] px-[0.6cqw]
                        rounded-[0.4cqw] gap-[0.3cqw]
                        origin-top
                        transition-[scale,translate] duration-[250ms] ease-out
                        ${
                            expanded
                                ? "scale-100 translate-y-0"
                                : "scale-[0.7] -translate-y-[7vh]"
                        }
                        ${className ?? ""}
                    `}
                >
                    <DoneIcon
                        className="w-auto h-[1.1cqw] self-center text-green-500"
                    />

                    <p className="h-full font-default">
                        {translateFunc
                            ? translateFunc(success.message)
                            : success.message}
                    </p>
                </div>
            </div>
        </div>
    );
}