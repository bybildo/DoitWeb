import InfoBar from "@components/InfoBar";
import LessonList from "@components/LessonList";
import { useLessonListLoader } from "@hooks/useLessonListLoader";

export default function HomePage() {
    const { userLessonsList, favoriteLessonsList, latestLessonsList } = useLessonListLoader();

    return (
        <div className="@container flex flex-row w-full">
            <div className="w-[80%] flex flex-col py-[1.5vw] px-[3vw] gap-[2.2vw]">
                <LessonList title="Latest lessons you created" lessonsList={userLessonsList} />
                <LessonList title="Latest lessons" lessonsList={latestLessonsList} />
                <LessonList title="Your favorite lessons" lessonsList={favoriteLessonsList} />
            </div>

            <aside className="w-[20%] relative">
                <InfoBar className=" sticky top-0 h-[calc(100vh-var(--spacing-cap))]" />
            </aside>
        </div>
    )
}