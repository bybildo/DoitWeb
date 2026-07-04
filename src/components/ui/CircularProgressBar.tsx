type Props = {
    className?: string;
    bgColor: string;
    fgColor: string;
    progress: number;
}

export default function CircularProgressBar({ progress, className, bgColor = "#e5e7eb", fgColor = "var(--color-accent)" }: Props) {
    return (
        <div className={`flex flex-col rounded-full items-center justify-center aspect-square ${className}`}
            style={{ background: `conic-gradient(${fgColor} 0%, ${fgColor} ${progress}%, ${bgColor} ${progress}% 100%)` }}>
            <div className="flex flex-col items-center justify-center rounded-full w-full h-full bg-primary">
                <p className="text-lesson-title font-semibold select-none">{progress}%</p>
            </div>
        </div>
    );
}