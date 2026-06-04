export default function InfoBar({ className = "" }) {
    return (
        <div className={`flex flex-col items-center py-[1.5vw] gap-[1.6vw] ${className} overflow-auto
                overflow-y-auto scrollbar-hide`} >
            <div className="w-[90%] h-[10vw] shrink-0 card-style"></div>
            <div className="w-[90%] h-[12vw] shrink-0 card-style"></div>
            <div className="w-[90%] h-[20vw] shrink-0 card-style"></div>
        </div >
    )
}