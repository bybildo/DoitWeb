import { useRef, useState, useCallback, useEffect } from "react";
import SpeakerIcon from "./icons/speaker";

export default function AudioButton({ src }: { src: string }) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        return () => {
            audioRef.current?.pause();
        };
    }, []);

    const handlePlay = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();

        if (!audioRef.current) {
            audioRef.current = new Audio(src);
            audioRef.current.addEventListener("ended", () => setIsPlaying(false));
        }

        if (isPlaying) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            setIsPlaying(false);
            return;
        }

        audioRef.current.currentTime = 0;
        audioRef.current.play();
        setIsPlaying(true);
    }, [isPlaying, src]);

    return (
        <button
            type="button"
            onClick={handlePlay}
            className={`flex items-center justify-center shrink-0 w-[2cqw] h-[2cqw] rounded-full
            transition-colors duration-150
            ${isPlaying ? "bg-accent/15 text-accent" : "text-hint hover:text-accent hover:bg-accent/10"}`}
        >
            <SpeakerIcon className={`w-[1.5cqw] h-[1.5cqw] ${isPlaying ? "animate-pulse" : ""}`} />
        </button>
    );
}