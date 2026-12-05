import CollectionList from "@components/CollectionList";
import InfoBar from "@components/InfoBar";
import LessonList from "@components/LessonList";
import { useLessonListLoader } from "@hooks/useLessonListLoader";

export default function HomePage() {
    const { userLessonsList, favoriteLessonsList, latestLessonsList, userLessonsDraftList, allPopularLessonsList, weekPopularLessonsList, userCollectionList} = useLessonListLoader();

    console.log(userCollectionList);

    return (
        <div className="@container flex flex-row w-full">
            <div className="w-[80%] flex flex-col py-[1.5vw] px-[3vw] gap-[2.2vw]">
                {userCollectionList && userCollectionList.length > 0 &&
                    <CollectionList title="Your collections" collectionsList={userCollectionList} />}
                {userLessonsList && userLessonsList.length > 0 &&
                    <LessonList title="Latest lessons you created" lessonsList={userLessonsList} />}
                {userLessonsDraftList && userLessonsDraftList.length > 0 &&
                    <LessonList title="Your draft lessons" lessonsList={userLessonsDraftList} type="draft" />}
                {latestLessonsList && latestLessonsList.length > 0 &&
                    <LessonList title="Latest lessons" lessonsList={latestLessonsList} />}
                {favoriteLessonsList && favoriteLessonsList.length > 0 &&
                    <LessonList title="Your favorite lessons" lessonsList={favoriteLessonsList} />}
                {weekPopularLessonsList && weekPopularLessonsList.length > 0 &&
                    <LessonList title="Week popular lessons" lessonsList={weekPopularLessonsList} />}
                {allPopularLessonsList && allPopularLessonsList.length > 0 &&
                    <LessonList title="All popular lessons" lessonsList={allPopularLessonsList} />}
            </div>

            <aside className="w-[20%] relative">
                <InfoBar className=" sticky top-0 h-[calc(100vh-var(--spacing-cap))]" />
            </aside>
        </div>
    )
}