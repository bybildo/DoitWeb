"use client";

import type { DeadlineProgressPercentDto, FsrsProgressPercentDto } from "@api/dtos";
import { useEffect, useRef, useState } from "react";

type Props = {
    className?: string;
    bgColor?: string;
    fgColor?: string;
    progress?: number;
    deadlineProgress?: DeadlineProgressPercentDto | null;
    fsrsProgress?: FsrsProgressPercentDto | null;
};

export default function CircularProgressBar({
    progress,
    deadlineProgress,
    fsrsProgress,
    className = "",
    bgColor = "rgba(156, 163, 175, 0.2)",
    fgColor = "var(--color-accent)",
}: Props) {
    const [isHovered, setIsHovered] = useState(false);

    const hasDeadline = deadlineProgress != null;
    const hasFsrs = fsrsProgress != null;
    const isFsrsMode = hasFsrs || hasDeadline;

    const showFsrs = hasFsrs && (!hasDeadline || isHovered);

    const targetReview = showFsrs ? Math.max(0, Math.min(100, fsrsProgress?.fsrsReview ?? 0)) : 0;
    // Об'єднуємо Learning і Relearning в один синій сегмент
    const targetInProgress = showFsrs
        ? Math.max(0, Math.min(100 - targetReview, (fsrsProgress?.fsrsLearning ?? 0) + (fsrsProgress?.fsrsRelearning ?? 0)))
        : 0;

    const targetSingle = !showFsrs
        ? Math.max(0, Math.min(100, hasDeadline ? deadlineProgress!.progressPercent : (progress ?? 0)))
        : 0;

    const targetCenterValue = showFsrs ? Math.min(100, targetReview) : targetSingle;

    const [animated, setAnimated] = useState({
        review: targetReview,
        inProgress: targetInProgress,
        single: targetSingle,
        center: targetCenterValue,
    });

    const currentRef = useRef(animated);
    currentRef.current = animated;

    useEffect(() => {
        const duration = 450;
        const start = { ...currentRef.current };
        const startTime = performance.now();
        let frameId: number;

        const animate = (time: number) => {
            const t = Math.min((time - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);

            setAnimated({
                review: start.review + (targetReview - start.review) * eased,
                inProgress: start.inProgress + (targetInProgress - start.inProgress) * eased,
                single: start.single + (targetSingle - start.single) * eased,
                center: start.center + (targetCenterValue - start.center) * eased,
            });

            if (t < 1) {
                frameId = requestAnimationFrame(animate);
            }
        };

        frameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameId);
    }, [targetReview, targetInProgress, targetSingle, targetCenterValue]);

    const reviewEnd = animated.review;
    const inProgressEnd = reviewEnd + animated.inProgress;

    const background = showFsrs
        ? `conic-gradient(
            #10b981 0% ${reviewEnd}%,
            ${fgColor} ${reviewEnd}% ${inProgressEnd}%,
            ${bgColor} ${inProgressEnd}% 100%
          )`
        : `conic-gradient(
            ${fgColor} 0% ${animated.single}%,
            ${bgColor} ${animated.single}% 100%
          )`;

    const canHoverToggle = hasDeadline && hasFsrs;

    return (
        <div
            onMouseEnter={() => canHoverToggle && setIsHovered(true)}
            onMouseLeave={() => canHoverToggle && setIsHovered(false)}
            className={`relative flex flex-col rounded-full items-center justify-center aspect-square ${canHoverToggle ? "cursor-pointer" : ""
                } ${className}`}
            style={{ background }}
        >
            <div className="flex flex-col items-center justify-center rounded-full w-full h-full bg-primary">
                <div className={`flex flex-col items-center ${isFsrsMode && hasDeadline ? "translate-y-[0.15cqw]" : ""}`}>
                    <p className="text-lesson-title font-semibold select-none leading-none tabular-nums">
                        {Math.round(animated.center)}%
                    </p>
                    {isFsrsMode && hasDeadline && (
                        <span className="text-[0.8cqw] leading-none text-hint font-medium mt-[0.3cqw] select-none">
                            {showFsrs ? "FSRS" : "Deadline"}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}