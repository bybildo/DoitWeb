import { memo, useCallback, useEffect, useRef, useState } from "react";
import CloseIcon from "./icons/close";

const ALLOWED_AUDIO_TYPES = [
    "audio/mpeg", "audio/mp3", "audio/wav",
    "audio/webm", "audio/ogg", "audio/mp4", "audio/aac"
];
const MAX_AUDIO_SIZE = 5 * 1024 * 1024; // 5 MB

type AudioControlProps = {
    audio?: File | string | null;
    onAudioChange: (file: File | null) => void;
    onActiveStateChange?: (isActive: boolean) => void;
};

export const AudioControl = memo(({ audio, onAudioChange, onActiveStateChange }: AudioControlProps) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recordingSeconds, setRecordingSeconds] = useState(0);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const cancelRecordRef = useRef(false);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (mediaRecorderRef.current?.state === "recording") {
                cancelRecordRef.current = true;
                mediaRecorderRef.current.stop();
            }
        };
    }, []);

    useEffect(() => {
        onActiveStateChange?.(isRecording);
    }, [isRecording, onActiveStateChange]);

    const startRecording = useCallback(async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;
            chunksRef.current = [];
            cancelRecordRef.current = false;

            recorder.ondataavailable = (ev) => {
                if (ev.data.size > 0) chunksRef.current.push(ev.data);
            };

            recorder.onstop = () => {
                stream.getTracks().forEach((t) => t.stop());
                if (timerRef.current) clearInterval(timerRef.current);
                setIsRecording(false);
                setRecordingSeconds(0);

                if (!cancelRecordRef.current && chunksRef.current.length > 0) {
                    const rawMimeType = recorder.mimeType || "audio/webm";
                    const cleanMimeType = rawMimeType.split(";")[0]; // <-- ось тут відрізаємо ;codecs=opus
                    const blob = new Blob(chunksRef.current, { type: cleanMimeType });

                    if (blob.size <= MAX_AUDIO_SIZE) {
                        const ext = cleanMimeType.split("/")[1] || "webm";
                        const file = new File([blob], `voice-${Date.now()}.${ext}`, { type: cleanMimeType });
                        onAudioChange(file);
                    }
                }
            };

            recorder.start();
            setIsRecording(true);
            setRecordingSeconds(0);
            timerRef.current = setInterval(() => {
                setRecordingSeconds((s) => s + 1);
            }, 1000);
        } catch {
            // Немає доступу до мікрофона
        }
    }, [onAudioChange]);

    const stopRecording = useCallback((e: React.MouseEvent, cancel = false) => {
        e.stopPropagation();
        cancelRecordRef.current = cancel;
        if (mediaRecorderRef.current?.state === "recording") {
            mediaRecorderRef.current.stop();
        }
    }, []);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        e.target.value = "";
        if (!file) return;
        if (!ALLOWED_AUDIO_TYPES.includes(file.type) || file.size > MAX_AUDIO_SIZE) return;
        onAudioChange(file);
    }, [onAudioChange]);

    const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

    if (audio) return null;

    if (isRecording) {
        return (
            <div className="flex items-center gap-[0.4cqw] px-[0.6cqw] py-[0.2cqw] rounded-full bg-error/10 border border-error/30">
                <span className="w-[0.5cqw] h-[0.5cqw] rounded-full bg-error animate-pulse" />
                <span className="text-[0.8cqw] font-mono text-error font-semibold select-none">
                    {formatTime(recordingSeconds)}
                </span>
                <button
                    type="button"
                    onClick={(e) => stopRecording(e, false)}
                    className="text-[0.8cqw] font-bold text-error hover:underline cursor-pointer"
                    title="Save"
                >
                    ✓
                </button>
                <button
                    type="button"
                    onClick={(e) => stopRecording(e, true)}
                    className="text-hint hover:text-error cursor-pointer"
                    title="Cancel"
                >
                    <CloseIcon className="w-[0.9cqw] h-[0.9cqw]" />
                </button>
            </div>
        );
    }

    return (
        <div className="group/audio flex items-center">
            <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_AUDIO_TYPES.join(",")}
                onChange={handleFileChange}
                className="hidden"
            />

            <button
                type="button"
                onClick={startRecording}
                className="flex items-center justify-center h-[2cqw] rounded-[0.5cqw] text-hint hover:text-error hover:bg-error/10 
                w-[2cqw] opacity-100 pointer-events-auto mr-[0.2cqw]
                md:w-0 md:opacity-0 md:overflow-hidden md:pointer-events-none md:mr-0
                md:group-hover/audio:w-[2cqw] md:group-hover/audio:opacity-100 md:group-hover/audio:pointer-events-auto md:group-hover/audio:mr-[0.2cqw]
                transition-all duration-150 cursor-pointer"
                title="Record voice"
            >
                <MicIcon className="w-auto h-[1.2cqw] shrink-0" />
            </button>

            <button
                type="button"
                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                className="flex items-center justify-center w-[2cqw] h-[2cqw] rounded-[0.5cqw] text-hint hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer"
                title="Upload audio file"
            >
                <AudioFileIcon className="w-auto h-[1.3cqw]" />
            </button>
        </div>
    );
});

function MicIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" x2="12" y1="19" y2="22" />
        </svg>
    );
}

function AudioFileIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
        </svg>
    );
}