import FireIcon from "@components/icons/fire"

type Props = {
    className?: string,
    streak: number
};

export default function FireSeries({className = "", streak}: Props) {
    return (
        <div className={`h-[65%] bg-primary rounded-[0.7vw] border-[0.1vh] pl-[0.85vw] pr-[1vw]
         shadow-default flex flex-row items-center font-medium gap-[0.3vw] ${className}`}>
            <FireIcon className="text-fire w-[1.15vw] h-[60%]"></FireIcon>
            <p className="text-text font-normal text-[1.1vw] select-none">{streak}</p>
        </div>
    )
}