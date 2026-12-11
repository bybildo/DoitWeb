import { memo, useCallback, useEffect, useRef, useState } from "react";
import CloseIcon from "./icons/close";

const BARS_COUNT = 32;
const FALLBACK_BARS = Array.from({ length: BARS_COUNT }, (_, i) => 0.25 + ((i * 37) % 70) / 100);

export const AudioPreview = memo(({ audio, onRemove }: { audio?: File | string | null; onRemove: () => void }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [bars, setBars] = useState<number[]>(FALLBACK_BARS);

    const audioElRef = useRef<HTMLAudioElement | null>(null);
    const objectUrlRef = useRef<string | null>(null);

    // Створюємо/очищуємо Audio-елемент та декодуємо хвилі
    useEffect(() => {
        setIsPlaying(false);
        setCurrentTime(0);
        setDuration(0);

        if (!audio) return;

        const src = audio instanceof File ? URL.createObjectURL(audio) : audio;
        if (audio instanceof File) objectUrlRef.current = src;

        const player = new Audio(src);
        audioElRef.current = player;

        const onLoadedMetadata = () => {
            if (Number.isFinite(player.duration)) setDuration(player.duration);
        };
        const onTimeUpdate = () => setCurrentTime(player.currentTime);
        const onEnded = () => {
            setIsPlaying(false);
            setCurrentTime(0);
        };

        player.addEventListener("loadedmetadata", onLoadedMetadata);
        player.addEventListener("timeupdate", onTimeUpdate);
        player.addEventListener("ended", onEnded);

        // Будуємо реальні хвилі (для File завжди працює, для URL — якщо дозволяє CORS)
        let cancelled = false;
        const extractPeaks = async () => {
            try {
                const buffer = audio instanceof File
                    ? await audio.arrayBuffer()
                    : await fetch(src).then((r) => r.arrayBuffer());

                const ctx = new AudioContext();
                const decoded = await ctx.decodeAudioData(buffer);
                await ctx.close();

                if (cancelled) return;

                const channel = decoded.getChannelData(0);
                const step = Math.floor(channel.length / BARS_COUNT);
                const rawPeaks: number[] = [];

                for (let i = 0; i < BARS_COUNT; i++) {
                    let max = 0;
                    const start = i * step;
                    for (let j = 0; j < step; j++) {
                        const val = Math.abs(channel[start + j] || 0);
                        if (val > max) max = val;
                    }
                    rawPeaks.push(max);
                }

                const maxPeak = Math.max(...rawPeaks, 0.01);

                const peaks = rawPeaks.map((p) => {
                    const normalized = p / maxPeak;
                    // Степінь < 1 (наприклад 0.65) піднімає тихі та середні звуки, роблячи хвилю живішою
                    const boosted = Math.pow(normalized, 0.65);
                    return Math.max(0.12, Math.min(1, boosted));
                });

                setBars(peaks);
            } catch {
                if (!cancelled) setBars(FALLBACK_BARS);
            }
        };
        extractPeaks();

        return () => {
            cancelled = true;
            player.pause();
            player.removeEventListener("loadedmetadata", onLoadedMetadata);
            player.removeEventListener("timeupdate", onTimeUpdate);
            player.removeEventListener("ended", onEnded);
            audioElRef.current = null;
            if (objectUrlRef.current) {
                URL.revokeObjectURL(objectUrlRef.current);
                objectUrlRef.current = null;
            }
        };
    }, [audio]);

    const togglePlay = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        const player = audioElRef.current;
        if (!player) return;

        if (isPlaying) {
            player.pause();
            setIsPlaying(false);
        } else {
            player.play();
            setIsPlaying(true);
        }
    }, [isPlaying]);

    const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        e.stopPropagation();
        const player = audioElRef.current;
        if (!player || !duration) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        player.currentTime = ratio * duration;
        setCurrentTime(player.currentTime);

        if (player.paused) {
            player.play();
            setIsPlaying(true);
        }
    }, [duration]);

    const formatTime = (sec: number) => {
        if (!Number.isFinite(sec) || sec <= 0) return "0:00";
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${String(s).padStart(2, "0")}`;
    };

    if (!audio) return null;

    const progress = duration > 0 ? currentTime / duration : 0;

    return (
        <div className="mt-[0.8cqw] w-full flex items-center gap-[0.8cqw] px-[0.9cqw] py-[0.55cqw] rounded-[0.8cqw] bg-accent/10 border border-accent/20">
            <button
                type="button"
                onClick={togglePlay}
                className="flex items-center justify-center w-[2.2cqw] h-[2.2cqw] rounded-full bg-accent text-primary shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                title={isPlaying ? "Pause" : "Play"}
            >
                <span className="text-[0.85cqw] leading-none">{isPlaying ? "❚❚" : (
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" xmlns="http://w3.org">
                        <path d="M5 3L21 12L5 21V3Z" />
                    </svg>
                )}</span>
            </button>

            <div
                onClick={handleSeek}
                className="flex-1 flex items-center justify-between gap-[0.18cqw] h-[2cqw] cursor-pointer"
            >
                {bars.map((height, i) => {
                    const isFilled = i / BARS_COUNT <= progress;
                    return (
                        <div
                            key={i}
                            style={{ height: `${Math.round(height * 100)}%` }}
                            className={`flex-1 rounded-full transition-colors duration-100 ${isFilled ? "bg-accent" : "bg-accent/30"
                                }`}
                        />
                    );
                })}
            </div>

            <span className="text-[0.85cqw] font-mono text-accent/80 font-medium select-none shrink-0">
                {formatTime(isPlaying || currentTime > 0 ? currentTime : duration)}
            </span>

            <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onRemove(); }}
                className="flex items-center justify-center w-[1.6cqw] h-[1.6cqw] rounded-full text-hint hover:text-error hover:bg-error/10 transition-colors shrink-0 cursor-pointer"
                title="Remove audio"
            >
                <CloseIcon className="w-[11px] h-[11px]" />
            </button>
        </div>
    );
});