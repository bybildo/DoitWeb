import { useNavigate } from "react-router-dom";
import CardsIcon from "./icons/cards";
import ProcentBar from "./ui/ProcentBar";
import type { LessonsShortListResponse } from "@api/dtos";
import ImageIcon from "./icons/image";
import { DateFormatter } from "@utils/DateFormatter";

type Props = {
    className?: string;
    lessonsList: LessonsShortListResponse;
    type?: "lesson" | "draft";
};

export default function LessonOnList({ className = "", lessonsList, type = "lesson" }: Props) {
    const navigate = useNavigate();

    function handleLessonClick() {
        navigate(`/lessons/${lessonsList.id}`);
    }

    function handleDraftClick() {
        navigate(`/drafts/${lessonsList.id}`);
    }

    return (
        <div className={`relative select-none card-style min-w-[420px] h-[300px] p-0 overflow-hidden cursor-pointer ${className}`}
            onClick={type === "lesson" ? handleLessonClick : handleDraftClick}>
            <div className="relative flex justify-end items-start p-cardSpacing-small bg-blue-950 overflow-hidden h-[47%]">
                {lessonsList.imageUrl && (
                    <img
                        className="absolute inset-0 w-full h-full object-cover"
                        src={lessonsList.imageUrl}
                        alt=""
                        draggable={false}
                    />
                )};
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
    )
}