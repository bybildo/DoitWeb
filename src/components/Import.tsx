import { useEffect, useRef } from "react";

type Props = {
    onClose: () => void
    addCards: (cards: {term: string, definition: string}[]) => void
}

export default function Import({ onClose }: Props) {
    const componentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (componentRef.current && !componentRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="fixed top-0 left-0 w-full h-full bg-black/50 flex items-center justify-center z-100">
            <div ref={componentRef} className="w-[120cqw] h-[65cqw] rounded-[2cqw] bg-white flex items-center justify-center">

            </div>
        </div>
    )
}