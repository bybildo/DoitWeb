import CardsIcon from "./icons/cards";
import ProcentBar from "./ui/ProcentBar";

export default function RecentLesson({ className = "" }) {
    return (
        <div className={`relative card-style w-[25vw] h-[20vw] p-0 overflow-hidden ${className}`}>
            <div className="flex flex-1 justify-end items-start p-cardSpacing-small bg-blue-950">
                <div className="flex bg-primary/80 rounded-small px-[0.5cqw] py-[0.25cqw]">
                    <p className="text-home-default">Language</p>
                </div>
            </div>
            <div className="shrink-0 flex flex-col gap-homeGap-regular p-cardSpacing-medium">
                <p className="text-home-title">Advanced Spaniss</p>
                <div className="flex flex-col gap-homeGap-small">
                    <div className="flex flex-row justify-between">
                        <p className="text-home-default text-text/60">Progress</p>
                        <p className="text-home-default text-accent">78%</p>
                    </div>
                    <ProcentBar className="w-full h-[0.6cqw]" percent={78} />
                </div>
                <div className="flex flex-row justify-between">
                    <div className="flex flex-row items-center gap-[0.3cqw]">
                        <CardsIcon className="w-auto h-[0.9cqw] text-text/55" />
                        <p className="text-home-default text-text/60">156 cards</p>
                    </div>
                    <p className="text-home-default text-text/60">2 hours ago</p>
                </div>
            </div>
        </div>
    )
}   