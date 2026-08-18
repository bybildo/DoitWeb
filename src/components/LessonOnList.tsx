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
        <div className={`relative select-none card-style min-w-[25vw] h-[20vw] p-0 overflow-hidden cursor-pointer ${className}`}
            onClick={type === "lesson" ? handleLessonClick : handleDraftClick}>
            <div className="relative flex justify-end items-start p-cardSpacing-small bg-blue-950 overflow-hidden h-[45%]">
                {lessonsList.imageUrl && (
                    <img
                        className="absolute inset-0 w-full h-full object-cover"
                        src={lessonsList.imageUrl}
                        alt=""
                    />
                )};
                <div className="relative z-10 flex flex-row items-center gap-[0.3cqw] bg-primary/80 rounded-small px-[0.5cqw] py-[0.25cqw]">
                    <p className="text-home-default">{lessonsList.topic}</p>
                    {lessonsList.isHavePictures && <ImageIcon className="w-auto h-[0.8cqw]" />}
                </div>
            </div>

            <div className="shrink-0 flex flex-col gap-homeGap-regular p-cardSpacing-medium">
                <p className="text-home-title">{lessonsList.title}</p>
                <div className="flex flex-col gap-homeGap-small">
                    <div className="flex flex-row justify-between">
                        <p className="text-home-default text-text/60">Progress</p>
                        <p className="text-home-default text-accent">{lessonsList.progress ?? 0}%</p>
                    </div>
                    <ProcentBar className="w-full h-[0.6cqw]" percent={lessonsList.progress ?? 0} />
                </div>
                <div className="flex flex-row justify-between">
                    <div className="flex flex-row items-center gap-[0.3cqw]">
                        <CardsIcon className="w-auto h-[0.9cqw] text-text/55" />
                        <p className="text-home-default text-text/60">{lessonsList.cardsCount} cards</p>
                    </div>
                    {lessonsList.openedAt && <p className="text-home-default text-text/60">{DateFormatter.toNearest(lessonsList.openedAt)}</p>}
                </div>
            </div>
        </div>
    )
}   