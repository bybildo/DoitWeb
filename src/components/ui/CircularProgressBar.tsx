"use client";

import { useEffect, useState } from "react";

type Props = {
    className?: string;
    bgColor?: string;
    fgColor?: string;
    progress: number;
};

export default function CircularProgressBar({
    progress,
    className = "",
    bgColor = "#e5e7eb",
    fgColor = "var(--color-accent)",
}: Props) {
    const [animatedProgress, setAnimatedProgress] = useState(progress);

    useEffect(() => {
        const duration = 500;
        const startValue = animatedProgress;
        const endValue = Math.max(0, Math.min(100, progress));
        const startTime = performance.now();

        let animationFrame: number;

        const animate = (time: number) => {
            const elapsed = time - startTime;
            const t = Math.min(elapsed / duration, 1);

            const eased = 1 - Math.pow(1 - t, 3);

            const value = startValue + (endValue - startValue) * eased;

            setAnimatedProgress(value);

            if (t < 1) {
                animationFrame = requestAnimationFrame(animate);
            }
        };

        animationFrame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrame);
    }, [progress]);

    return (
        <div
            className={`flex flex-col rounded-full items-center justify-center aspect-square ${className}`}
            style={{
                background: `conic-gradient(
                    ${fgColor} 0%,
                    ${fgColor} ${animatedProgress}%,
                    ${bgColor} ${animatedProgress}% 100%
                )`,
            }}
        >
            <div className="flex flex-col items-center justify-center rounded-full w-full h-full bg-primary">
                <p className="text-lesson-title font-semibold select-none">
                    {Math.round(animatedProgress)}%
                </p>
            </div>
        </div>
    );
}