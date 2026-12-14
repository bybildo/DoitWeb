import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CardsIcon from "./icons/cards";
import type { LessonsShortListResponse } from "@api/dtos";
import ImageIcon from "./icons/image";
import { DateFormatter } from "@utils/DateFormatter";
import { useMemo, useState } from "react";
import CollectionItemToolbar from "./CollectionItemToolbar";
import { DotsIcon } from "./CardsToolbar";

type Props = {
    className?: string;
    lessonsList: LessonsShortListResponse;
    type?: "lesson" | "draft";
    orientation?: "vertical" | "horizontal";
    onCollectionDelete?: () => void;
};

export default function LessonOnList({
    className = "",
    onCollectionDelete,
    lessonsList,
    type = "lesson",
    orientation = "vertical",
}: Props) {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [isToolbarOpen, setIsToolbarOpen] = useState(false);
    const [isProgressHovered, setIsProgressHovered] = useState(false);

    const total = lessonsList.cardsCount ?? 0;

    // FSRS відсотки з DTO (зелені = Review, сині = Learning + Relearning)
    const fsrs = lessonsList.fsrsProgressPercent;
    const mastered = Math.max(0, Math.min(100, fsrs?.fsrsReview ?? 0));
    const inProgress = Math.max(
        0,
        Math.min(100 - mastered, (fsrs?.fsrsLearning ?? 0) + (fsrs?.fsrsRelearning ?? 0))
    );
    const hasFsrsData = type === "lesson" && fsrs != null && (mastered > 0 || inProgress > 0 || total > 0);

    // Дедлайн
    const deadlineData = type === "lesson" ? lessonsList.deadlineProgressPercent : undefined;
    const hasDeadline = deadlineData != null;
    const deadlinePercent = Math.max(0, Math.min(100, deadlineData?.progressPercent ?? 0));

    // Чи показувати блок прогресу взагалі
    const showProgressBlock = type === "lesson" && (hasDeadline || (fsrs != null && total > 0));
    const showFsrsView = !hasDeadline || isProgressHovered;

    // Розрахунок днів до дедлайну
    const deadlineInfo = useMemo(() => {
        const rawDate = lessonsList.deadlineDate ?? deadlineData?.deadline;
        if (!rawDate || type !== "lesson") return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const target = new Date(rawDate);
        target.setHours(0, 0, 0, 0);

        const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        const isUrgent = diffDays <= 3;

        return {
            label: DateFormatter.toNearest(rawDate),
            isUrgent,
        };
    }, [lessonsList.deadlineDate, deadlineData?.deadline, type]);

    const dueCount = type === "lesson" ? (lessonsList.fsrsDueCount ?? 0) : 0;
    const newCount = type === "lesson" ? (lessonsList.fsrsNewCount ?? 0) : 0;
    const dateValue = lessonsList.openedAt ?? lessonsList.updatedAt;

    function handleLessonClick() {
        navigate(`/lessons/${lessonsList.id}`);
    }

    function handleDraftClick() {
        navigate(`/drafts/${lessonsList.id}`);
    }

    const progressSection = showProgressBlock && (
        <div
            onMouseEnter={() => hasDeadline && setIsProgressHovered(true)}
            onMouseLeave={() => hasDeadline && setIsProgressHovered(false)}
            className="flex flex-col gap-[4px]"
        >
            <div className="flex flex-row items-center justify-between gap-[6px]">
                <div className="flex items-center gap-[5px] min-w-0">
                    <p className="text-[12px] leading-none text-text/60  min-w-0">
                        {hasDeadline && !showFsrsView
                            ? t("Collection.Target")
                            : t("Collection.Progress")}:
                        {deadlineInfo  && !showFsrsView && (
                            <span
                                className={`ml-[5px] ${deadlineInfo.isUrgent
                                        ? "text-error/85 font-semibold"
                                        : "text-text/60"
                                    }`}
                            >
                                {deadlineInfo.label}
                            </span>
                        )}
                    </p>
                </div>

                <span className="text-[12px] text-text/60 tabular-nums shrink-0">
                    {showFsrsView ? `${mastered}%` : `${deadlinePercent}%`}
                </span>
            </div>

            {showFsrsView ? (
                <div className="flex flex-row w-full h-[6px] gap-[2px] rounded-full overflow-hidden bg-hint/20">
                    {mastered > 0 && (
                        <div
                            className="h-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${mastered}%` }}
                        />
                    )}
                    {inProgress > 0 && (
                        <div
                            className="h-full bg-accent transition-all duration-300"
                            style={{ width: `${inProgress}%` }}
                        />
                    )}
                </div>
            ) : (
                <div className="flex flex-row w-full h-[6px] rounded-full overflow-hidden bg-hint/20">
                    <div
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${deadlinePercent}%` }}
                    />
                </div>
            )}
        </div>
    );

    const fsrsBadges = (dueCount > 0 || newCount > 0) && (
        <div className="flex flex-row flex-wrap items-center gap-[6px]">
            {newCount > 0 && (
                <span className="flex items-center gap-[5px] rounded-full bg-accent/10 px-[8px] py-[2px] text-[12px] font-semibold text-accent">
                    <span className="w-[5px] h-[5px] rounded-full bg-accent" />
                    {t("Collection.NewCount", { count: newCount })}
                </span>
            )}
            {dueCount > 0 && (
                <span className="flex items-center gap-[5px] rounded-full bg-error/10 px-[8px] py-[2px] text-[12px] font-semibold text-error">
                    <span className="w-[5px] h-[5px] rounded-full bg-error" />
                    {t("Collection.DueCount", { count: dueCount })}
                </span>
            )}
        </div>
    );

    if (orientation === "horizontal") {
        return (
            <div
                className={`group relative select-none card-style w-full h-[136px] p-0 cursor-pointer flex flex-row ${className}`}
                onClick={type === "lesson" ? handleLessonClick : handleDraftClick}>
                <div className="relative w-[200px] shrink-0 bg-blue-950 overflow-hidden rounded-l-[inherit]">
                    {lessonsList.imageUrl && (
                        <img
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            src={lessonsList.imageUrl}
                            alt=""
                        />
                    )}
                    <div className="absolute top-[8px] left-[8px] z-10 flex flex-row items-center gap-[5px] bg-primary/80 rounded-small px-[8px] py-[3px] max-w-[calc(100%-16px)]">
                        <p className="text-home-default truncate">{lessonsList.topic}</p>
                        {lessonsList.isHavePictures && <ImageIcon className="w-auto h-[13px] shrink-0" />}
                    </div>
                </div>

                <div className="flex flex-col justify-between flex-1 min-w-0 px-cardSpacing-medium py-cardSpacing-small">
                    <div className="flex flex-row items-center justify-between gap-homeGap-medium min-w-0">
                        <p className="text-home-title font-semibold truncate">{lessonsList.title}</p>

                        <div className="flex flex-row items-center gap-[8px] shrink-0">
                            {fsrsBadges}

                            {onCollectionDelete && (
                                <div className="relative" onClick={(e) => e.stopPropagation()}>
                                    <button
                                        type="button"
                                        onClick={() => setIsToolbarOpen(prev => !prev)}
                                        className="flex items-center justify-center w-[24px] h-[24px] rounded-small text-hint hover:text-text transition-colors"
                                    >
                                        <DotsIcon className="w-[18px] h-[18px]" />
                                    </button>

                                    {isToolbarOpen && (
                                        <div className="absolute right-0 top-[calc(100%+4px)] z-50">
                                            <CollectionItemToolbar
                                                type="lesson"
                                                onClose={() => setIsToolbarOpen(false)}
                                                onDelete={onCollectionDelete}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-homeGap-small">
                        {progressSection}

                        <div className="flex flex-row items-center justify-between gap-homeGap-small">
                            <div className="flex flex-row items-center gap-[5px] min-w-0">
                                <CardsIcon className="w-auto h-[14px] shrink-0 text-text/55" />
                                <p className="text-[12px] text-text/60 truncate">{lessonsList.cardsCount} cards</p>
                            </div>
                            {dateValue && (
                                <p className="text-[12px] text-text/60 shrink-0">{DateFormatter.toNearest(dateValue)}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className={`relative select-none card-style min-w-[300px] flex flex-col p-0 overflow-hidden cursor-pointer ${className}`}
            onClick={type === "lesson" ? handleLessonClick : handleDraftClick}>
            <div className="relative flex justify-end items-start p-cardSpacing-small bg-blue-950 overflow-hidden h-[135px] shrink-0">
                {lessonsList.imageUrl && (
                    <img
                        className="absolute inset-0 w-full h-full object-cover"
                        src={lessonsList.imageUrl}
                        alt=""
                    />
                )}
                <div className="relative z-10 flex flex-row items-center gap-[5px] bg-primary/80 rounded-small px-[8px] py-[4px]">
                    <p className="text-home-default">{lessonsList.topic}</p>
                    {lessonsList.isHavePictures && <ImageIcon className="w-auto h-[13px]" />}
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-between gap-homeGap-small p-5">
                <p className="text-home-title truncate">{lessonsList.title}</p>

                {progressSection}

                <div className="flex flex-row items-center justify-between">
                    <div className="flex flex-row items-center gap-[5px]">
                        <CardsIcon className="w-auto h-[14px] text-text/55" />
                        <p className="text-[12px] text-text/60">{lessonsList.cardsCount} cards</p>
                    </div>
                    {dateValue && (
                        <p className="text-[12px] text-text/50">{DateFormatter.toNearest(dateValue)}</p>
                    )}
                </div>

                {fsrsBadges}
            </div>
        </div>
    );
}