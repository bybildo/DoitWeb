import { useRef, useState, useCallback, use, useEffect } from "react";
import { useTranslation } from "react-i18next";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_FILE_SIZE_MB = 5;

type Props = {
    exportFile?: File | null;
    setFile: (file: File) => void;
    onRemove?: () => void;
    className?: string;
};

export default function PhotoUpload({ setFile, exportFile: file, onRemove, className = "" }: Props) {
    const { t } = useTranslation();
    const inputRef = useRef<HTMLInputElement>(null);

    const [isDragging, setIsDragging] = useState(false);
    const [localPreview, setLocalPreview] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const displayedPreview = localPreview ?? null;

    useEffect(() => {
        validateAndSetFile(file);
    }, [file]);

    const validateAndSetFile = useCallback((file: File | undefined | null) => {
        if (!file) return;

        if (!ALLOWED_TYPES.includes(file.type)) {
            setError(t("UI.PhotoUpload.TypeError"));
            return;
        }

        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            setError(t("UI.PhotoUpload.SizeError", { size: MAX_FILE_SIZE_MB }));
            return;
        }

        setError(null);

        const objectUrl = URL.createObjectURL(file);
        setLocalPreview(objectUrl);
        setFile && setFile(file);
    }, [setFile, t]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        validateAndSetFile(file);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        validateAndSetFile(file);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (localPreview) URL.revokeObjectURL(localPreview);
        setLocalPreview(null);
        setError(null);
        onRemove?.();
    };

    const handleClick = () => {
        inputRef.current?.click();
    };

    return (
        <div className={`flex flex-col gap-[0.7cqw] ${className}`}>
            <input
                ref={inputRef}
                type="file"
                accept={ALLOWED_TYPES.join(",")}
                onChange={handleInputChange}
                className="hidden"
            />

            <div
                onClick={handleClick}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`relative     h-full flex flex-col items-center justify-center gap-[0.8cqw]
                w-full rounded-[1cqw] cursor-pointer overflow-hidden
                border-[0.2cqw] border-dashed transition-colors duration-150
                ${isDragging
                        ? "border-accent bg-accent/5"
                        : error
                            ? "border-error/50 bg-error/[0.03]"
                            : "border-hint/30 hover:border-accent/40 hover:bg-accent/[0.02]"}`}
            >
                {displayedPreview ? (
                    <>
                        <img
                            src={displayedPreview}
                            alt=""
                            className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/0 hover:bg-black/40 transition-colors duration-150
                            flex items-center justify-center opacity-0 hover:opacity-100">
                            <p className="select-none font-default font-semibold text-addLesson-small text-white">
                                {t("UI.PhotoUpload.Replace")}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleRemove}
                            className="absolute top-[0.6cqw] right-[0.6cqw] flex items-center justify-center
                            w-[2cqw] h-[2cqw] rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                        >
                            <CloseIcon className="w-[1cqw] h-[1cqw]" />
                        </button>
                    </>
                ) : (
                    <>
                        <div className="flex items-center justify-center w-[3.4cqw] h-[3.4cqw] rounded-full bg-hint/10">
                            <ImageIcon className="w-[1.7cqw] h-[1.7cqw] text-hint" />
                        </div>
                        <div className="flex flex-col items-center gap-[0.2cqw]">
                            <p className="select-none font-default font-semibold text-addLesson-default text-text text-center">
                                {t("UI.PhotoUpload.DragHere")}
                            </p>
                            <p className="select-none font-default text-addLesson-small text-hint text-center">
                                {t("UI.PhotoUpload.OrClick")}
                            </p>
                        </div>
                    </>
                )}
            </div>

            {error && (
                <p className="select-none font-default font-medium text-addLesson-small text-error">
                    {error}
                </p>
            )}
        </div>
    );
}

function ImageIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.8" />
            <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function CloseIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}