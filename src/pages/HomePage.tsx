import InfoBar from "@components/InfoBar";
import RecrentLessons from "@components/RecentLessons";


export default function HomePage() {
    return (
        <div className="@container flex flex-row w-full">
            <div className="w-[80%] flex flex-col py-[1.5vw] px-[3vw] gap-[2.2vw]">
                <RecrentLessons />
            </div>

            <aside className="w-[20%] relative">
                <InfoBar className=" sticky top-0 h-[calc(100vh-var(--spacing-cap))]" />
            </aside>
        </div>
    )
}