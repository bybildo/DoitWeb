import RecentLesson from "./RecentLesson";

export default function RecentLessons({ className = "" }) {
    return (
        <div className={`text-2xl flex flex-col gap-[1.5vw] ${className}`}>
            <p>Recent Lessons</p>
            <div className="-ml-[0.25vw] flex flex-row gap-[1.5vw] overflow-hidden
                flex-nowrap overflow-x-auto scrollbar-hide" >
                <RecentLesson className="card-style w-[25vw] h-[15vw] shrink-0" />
                <RecentLesson className="card-style w-[25vw] h-[15vw] shrink-0" />
                <RecentLesson className="card-style w-[25vw] h-[15vw] shrink-0" />
            </div>
        </div>
    )
}   