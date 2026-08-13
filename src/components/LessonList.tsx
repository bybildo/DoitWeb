import type { LessonsShortListResponse } from "@api/dtos";
import LessonOnList from "./LessonOnList";

type Props = {
    className?: string
    title: string
    lessonsList: LessonsShortListResponse[] | undefined
}

export default function LessonList({ className = "", lessonsList, title }: Props) {
    return (
        <div className={`text-text text-home-title flex flex-col gap-homeGap-medium ${className}`}>
            {lessonsList && title && <p>{title}</p>}
            <div className="overflow-x-auto scrollbar-hide">
                <div className="flex flex-row gap-homeGap-medium flex-nowrap p-2">
                    {lessonsList?.map((lesson, index) => (
                        <LessonOnList key={index} lessonsList={lesson} />
                    ))}
                </div>
            </div>
        </div>
    )
}   