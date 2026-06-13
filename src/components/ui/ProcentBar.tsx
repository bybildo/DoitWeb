type Props = {
    className?: string
    percent?: number
}

export default function ProcentBar({ className = "", percent = 0} : Props) {
    return (
        <div className={`rounded-full bg-text/5 ${className}`}>
            <div className={`rounded-full bg-accent h-full`} style={{ width: `${percent}%` }}></div>
        </div>
    );
}