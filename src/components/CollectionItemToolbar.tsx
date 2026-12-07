import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import TrashIcon from "./icons/trash";

type Props = {
    type: "lesson" | "subscription";
    onClose: () => void;
    onDelete: () => void;
};

export default function CollectionItemToolbar({
    type,
    onClose,
    onDelete,
}: Props) {
    const { t } = useTranslation();

    const [isConfirming, setIsConfirming] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [onClose]);

    const labelKey =
        type === "subscription"
            ? "Collection.Toolbar.RemoveSubscribeFromCollection"
            : "Lesson.Toolbar.RemoveLessonFromCollection";

    const handleClick = () => {
        if (!isConfirming) {
            setIsConfirming(true);
            return;
        }

        onDelete();
        setIsConfirming(false);
        onClose();
    };

    return (
        <div
            ref={containerRef}
            className="relative z-50 w-[23cqw] bg-primary rounded-[1cqw] shadow-default border border-hint/10 p-[0.5cqw] flex flex-col"
        >
            <button
                type="button"
                onClick={handleClick}
                onMouseLeave={() => isConfirming && setIsConfirming(false)}
                className={`flex items-center gap-[0.9cqw] px-[1cqw] py-[0.9cqw] rounded-[0.7cqw]
                font-default font-medium text-addLesson-small text-left transition-colors duration-150
                ${isConfirming ? "bg-error/10 text-error" : "text-error hover:bg-error/8"}`}
            >
                <TrashIcon className="w-[1.5cqw] h-[1.5cqw] shrink-0" />
                <span className="flex-1">
                    {isConfirming ? t("Collection.Toolbar.ConfirmDelete") : t(labelKey)}
                </span>
            </button>
        </div>
    );
}