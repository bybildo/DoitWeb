import InfoBar from "@components/InfoBar";
import RecrentLessons from "@components/RecentLessons";
import UsageAndContext from "@components/UsageAndContext";
import WordOfDay from "@components/WordOfDay";

export default function HomePage() {
    return (
        <div className="flex flex-row w-full">
            <div className="w-[80%] flex flex-col py-[1.5vw] px-[3vw] gap-[2.2vw]">
                <div className="flex flex-row justify-center gap-[3vw]">
                    <WordOfDay className="card-style w-[36%] h-[14vw]"></WordOfDay>
                    <UsageAndContext className="card-style w-[36%] h-[14vw]"></UsageAndContext>
                </div>
                <RecrentLessons className="" />


            </div>

            <aside className="w-[20%] relative">
                <InfoBar className=" sticky top-0 h-[calc(100vh-var(--spacing-cap))]" />
            </aside>
        </div>
    )
}