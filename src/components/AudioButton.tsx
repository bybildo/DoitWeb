import { useRef, useState, useCallback, useEffect } from "react";
import SpeakerIcon from "./icons/speaker";
import { AchievementCodeType } from "@api/dtos";
import { useUnlockAchievementMutation } from "@hooks/AchievementQueryHooks";

let audioStreakTracker: { src: string | null; count: number } = {
    src: null,
    count: 0,
};

export default function AudioButton({ src }: { src: string }) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const { unlock } = useUnlockAchievementMutation();

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
            setIsPlaying(false);
        }

        return () => {
            audioRef.current?.pause();
        };
    }, [src]);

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

        if (audioStreakTracker.src === src) {
            audioStreakTracker.count += 1;
        } else {
            audioStreakTracker = { src, count: 1 };
        }

        if (audioStreakTracker.count === 10) {
            unlock(AchievementCodeType.AudioObsessed);
        }

        audioRef.current.currentTime = 0;
        audioRef.current.play();
        setIsPlaying(true);
    }, [isPlaying, src, unlock]);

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