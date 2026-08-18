import InfoBar from "@components/InfoBar";
import LessonList from "@components/LessonList";
import { useLessonListLoader } from "@hooks/useLessonListLoader";

export default function HomePage() {
    const { userLessonsList, favoriteLessonsList, latestLessonsList, userLessonsDraftList } = useLessonListLoader();

    return (
        <div className="@container flex flex-row w-full">
            <div className="w-[80%] flex flex-col py-[1.5vw] px-[3vw] gap-[2.2vw]">
                {userLessonsList && userLessonsList.length > 0 &&
                    <LessonList title="Latest lessons you created" lessonsList={userLessonsList} />}
                {userLessonsDraftList && userLessonsDraftList.length > 0 &&
                    <LessonList title="Your draft lessons" lessonsList={userLessonsDraftList} type="draft" />}
                {latestLessonsList && latestLessonsList.length > 0 &&
                    <LessonList title="Latest lessons" lessonsList={latestLessonsList} />}
                {favoriteLessonsList && favoriteLessonsList.length > 0 &&
                    <LessonList title="Your favorite lessons" lessonsList={favoriteLessonsList} />}
            </div>

            <aside className="w-[20%] relative">
                <InfoBar className=" sticky top-0 h-[calc(100vh-var(--spacing-cap))]" />
            </aside>
        </div>
    )
}