import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CardsIcon from "./icons/cards";
import ProcentBar from "./ui/ProcentBar";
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

    function handleLessonClick() {
        navigate(`/lessons/${lessonsList.id}`);
    }

    function handleDraftClick() {
        navigate(`/drafts/${lessonsList.id}`);
    }

    const onClick = type === "lesson" ? handleLessonClick : handleDraftClick;

    if (orientation === "horizontal") {
        return (
            <div className={`relative select-none card-style w-full h-[125px] p-0 overflow-hidden cursor-pointer flex flex-row ${className}`}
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
                    <div className="flex flex-col gap-[2px] min-w-0">
                        <p className="text-home-title truncate">{lessonsList.title}</p>
                        <p className="text-home-default text-text/60 line-clamp-1">{lessonsList.description}</p>
                    </div>

                    <div className="flex flex-col gap-homeGap-small">
                        <div className="flex flex-col gap-[4px]">
                            <div className="flex flex-row justify-between">
                                <p className="text-home-default text-text/60">{t("Collection.Progress")}</p>
                                <p className="text-home-default text-accent">{lessonsList.progress ?? 0}%</p>
                            </div>
                            <ProcentBar className="w-full h-[6px]" percent={lessonsList.progress ?? 0} />
                        </div>

                        <div className="flex flex-row items-center justify-between">
                            <div className="flex flex-row items-center gap-[5px]">
                                <CardsIcon className="w-auto h-[14px] text-text/55" />
                                <p className="text-home-default text-text/60">{lessonsList.cardsCount} cards</p>
                            </div>
                            {lessonsList.openedAt && (
                                <p className="text-home-default text-text/60">{DateFormatter.toNearest(lessonsList.openedAt)}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`relative select-none card-style min-w-[420px] h-[300px] p-0 overflow-hidden cursor-pointer ${className}`}
            onClick={onClick}>
            <div className="relative flex justify-end items-start p-cardSpacing-small bg-blue-950 overflow-hidden h-[47%]">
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

            <div className="shrink-0 flex flex-col gap-homeGap-regular p-cardSpacing-medium">
                <p className="text-home-title">{lessonsList.title}</p>
                <div className="flex flex-col gap-homeGap-small">
                    <div className="flex flex-row justify-between">
                        <p className="text-home-default text-text/60">Progress</p>
                        <p className="text-home-default text-accent">{lessonsList.progress ?? 0}%</p>
                    </div>
                    <ProcentBar className="w-full h-[6px]" percent={lessonsList.progress ?? 0} />
                </div>
                <div className="flex flex-row justify-between">
                    <div className="flex flex-row items-center gap-[5px]">
                        <CardsIcon className="w-auto h-[14px] text-text/55" />
                        <p className="text-home-default text-text/60">{lessonsList.cardsCount} cards</p>
                    </div>
                    {lessonsList.openedAt && <p className="text-home-default text-text/60">{DateFormatter.toNearest(lessonsList.openedAt)}</p>}
                </div>
            </div>
        </div>
    );
}