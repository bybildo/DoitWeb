import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CardsIcon from "./icons/cards";
import type { LessonsShortListResponse } from "@api/dtos";
import ImageIcon from "./icons/image";
import { DateFormatter } from "@utils/DateFormatter";
import { useState } from "react";
import CollectionItemToolbar from "./CollectionItemToolbar";
import { DotsIcon } from "./CardsToolbar";

type Props = {
    className?: string;
    lessonsList: LessonsShortListResponse;
    type?: "lesson" | "draft";
    orientation?: "vertical" | "horizontal";
    onCollectionDelete?: () => void;
};

export default function LessonOnList({ className = "", onCollectionDelete, lessonsList, type = "lesson", orientation = "vertical" }: Props) {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [isToolbarOpen, setIsToolbarOpen] = useState(false);

    const mp = lessonsList.masteryProgressPercent;
    const headline = mp?.memorization ?? 0;
    const total = lessonsList.cardsCount ?? 0;
    const fresh = total > 0 ? Math.min(100, Math.round((lessonsList.fsrsNewCount ?? 0) / total * 100)) : 0;
    const inProgress = total > 0 ? Math.min(100 - fresh, Math.round((lessonsList.fsrsDueCount ?? 0) / total * 100)) : 0;
    const mastered = total > 0 ? Math.max(0, 100 - fresh - inProgress) : 0;

    const dueCount = type === "lesson" ? (lessonsList.fsrsDueCount ?? 0) : 0;
    const newCount = type === "lesson" ? (lessonsList.fsrsNewCount ?? 0) : 0;
    const dateValue = lessonsList.openedAt ?? lessonsList.updatedAt;

    function handleLessonClick() {
        navigate(`/lessons/${lessonsList.id}`);
    }

    function handleDraftClick() {
        navigate(`/drafts/${lessonsList.id}`);
    }

    const onClick = type === "lesson" ? handleLessonClick : handleDraftClick;

    const progressBar = (
        <div className="flex flex-row w-full h-[6px] gap-[2px] rounded-full overflow-hidden bg-hint/20">
            {mastered > 0 && <div className="h-full bg-emerald-500" style={{ width: `${mastered}%` }} />}
            {inProgress > 0 && <div className="h-full bg-accent" style={{ width: `${inProgress}%` }} />}
            {fresh > 0 && <div className="h-full bg-hint/40" style={{ width: `${fresh}%` }} />}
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
                onClick={onClick}>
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
                        <div className="flex flex-col gap-[4px]">
                            <p className="text-[12px] text-text/60">{t("Collection.Progress")}</p>
                            {progressBar}
                        </div>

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
            onClick={onClick}>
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

                <div className="flex flex-col gap-[4px]">
                    <div className="flex flex-row justify-between">
                        <p className="text-[12px] text-text/60">{t("Collection.Progress")}:</p>
                    </div>
                    {progressBar}
                </div>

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