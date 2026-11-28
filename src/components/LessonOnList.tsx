import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CardsIcon from "./icons/cards";
import type { LessonsShortListResponse } from "@api/dtos";
import ImageIcon from "./icons/image";
import { DateFormatter } from "@utils/DateFormatter";

type Props = {
    className?: string;
    lessonsList: LessonsShortListResponse;
    type?: "lesson" | "draft";
    orientation?: "vertical" | "horizontal";
};

export default function LessonOnList({ className = "", lessonsList, type = "lesson", orientation = "vertical" }: Props) {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const mp = lessonsList.masteryProgressPercent;
    const headline = mp?.memorization ?? 0;
    const mastered = Math.min(100, mp?.fsrsReview ?? 0);
    const inProgress = Math.min(100 - mastered, (mp?.fsrsLearning ?? 0) + (mp?.fsrsRelearning ?? 0));
    const fresh = Math.max(0, 100 - mastered - inProgress);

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
                className={`relative select-none card-style w-full h-[132px] p-0 overflow-hidden cursor-pointer flex flex-row ${className}`}
                onClick={onClick}>
                <div className="relative w-[200px] shrink-0 bg-blue-950 overflow-hidden">
                    {lessonsList.imageUrl && (
                        <img className="absolute inset-0 w-full h-full object-cover" src={lessonsList.imageUrl} alt="" />
                    )}
                    <div className="absolute top-[8px] left-[8px] z-10 flex flex-row items-center gap-[5px] bg-primary/80 rounded-small px-[8px] py-[3px] max-w-[calc(100%-16px)]">
                        <p className="text-home-default truncate">{lessonsList.topic}</p>
                        {lessonsList.isHavePictures && <ImageIcon className="w-auto h-[13px] shrink-0" />}
                    </div>
                </div>

                <div className="flex flex-col justify-between flex-1 min-w-0 px-cardSpacing-medium py-cardSpacing-small">
                    <div className="flex flex-row items-center justify-between gap-homeGap-medium min-w-0">
                        <p className="text-home-title truncate">{lessonsList.title}</p>
                        <div className="shrink-0">{fsrsBadges}</div>
                    </div>

                    <div className="flex flex-col gap-homeGap-small">
                        <div className="flex flex-col gap-[4px]">
                            <div className="flex flex-row justify-between">
                                <p className="text-[12px] text-text/60">{t("Collection.Progress")}</p>
                                <p className="text-[12px] font-medium text-accent">{headline}%</p>
                            </div>
                            {progressBar}
                        </div>

                        <div className="flex flex-row items-center justify-between">
                            <div className="flex flex-row items-center gap-[5px]">
                                <CardsIcon className="w-auto h-[14px] text-text/55" />
                                <p className="text-[12px] text-text/60">{lessonsList.cardsCount} cards</p>
                            </div>
                            {dateValue && (
                                <p className="text-[12px] text-text/60">{DateFormatter.toNearest(dateValue)}</p>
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