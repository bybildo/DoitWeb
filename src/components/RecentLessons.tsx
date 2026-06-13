import RecentLesson from "./RecentLesson";

export default function RecentLessons({ className = "" }) {
    return (
        <div className={`text-text text-home-title flex flex-col gap-homeGap-medium ${className}`}>
            <p>My lessons</p>
            <div className="-ml-[0.25vw] flex flex-row gap-homeGap-medium
                flex-nowrap scrollbar-hide" >
                <RecentLesson />
                <RecentLesson />
                <RecentLesson />
            </div>
        </div>
    )
}   