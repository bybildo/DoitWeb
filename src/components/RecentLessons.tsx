import { useMyLessonShortListLoader } from "@hooks/useMyLessonShortListLoader";
import RecentLesson from "./RecentLesson";

export default function RecentLessons({ className = "" }) {
   const { 
        data: userLessonsList, 
        isLoading, 
        isError 
    } = useMyLessonShortListLoader();

    return (
        <div className={`text-text text-home-title flex flex-col gap-homeGap-medium ${className}`}>
            <p>My lessons</p>
            <div className="overflow-x-auto scrollbar-hide">
                <div className="flex flex-row gap-homeGap-medium flex-nowrap p-2">
                    {userLessonsList?.map((lesson, index) => (
                        <RecentLesson key={index} lessonsList={lesson} />
                    ))}
                </div>
            </div>
        </div>
    )
}   