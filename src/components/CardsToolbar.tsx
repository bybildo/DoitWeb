import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAddLessonBuild } from "@contexts/AddLessonContext";

type ActionConfig = {
    id: string;
    labelKey: string;
    Icon: React.ComponentType<{ className?: string }>;
    action: () => void;
    destructive?: boolean;
    needsConfirm?: boolean;
};

type Props = {
    onClose: () => void;
};

export default function CardsToolbar({ onClose }: Props) {
    const { t } = useTranslation();
    const {
        clearAllTerms, clearAllDefinitions, removeEmptyCards,
        removeAllCards, removeDuplicates, sortAlphabetically,
    } = useAddLessonBuild();

    const [confirmingId, setConfirmingId] = useState<string | null>(null);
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

    const ACTIONS: ActionConfig[] = [
        {
            id: "clearTerms",
            labelKey: "AddLesson.CardManagement.Toolbar.ClearTerms",
            Icon: EraserTermIcon,
            action: clearAllTerms,
        },
        {
            id: "clearDefinitions",
            labelKey: "AddLesson.CardManagement.Toolbar.ClearDefinitions",
            Icon: EraserDefinitionIcon,
            action: clearAllDefinitions,
        },
        {
            id: "removeEmpty",
            labelKey: "AddLesson.CardManagement.Toolbar.RemoveEmpty",
            Icon: TrashEmptyIcon,
            action: removeEmptyCards,
        },
        {
            id: "removeDuplicates",
            labelKey: "AddLesson.CardManagement.Toolbar.RemoveDuplicates",
            Icon: DuplicateIcon,
            action: removeDuplicates,
        },
        {
            id: "sort",
            labelKey: "AddLesson.CardManagement.Toolbar.Sort",
            Icon: SortIcon,
            action: sortAlphabetically,
        },
        {
            id: "removeAll",
            labelKey: "AddLesson.CardManagement.Toolbar.RemoveAll",
            Icon: TrashIcon,
            action: removeAllCards,
            destructive: true,
            needsConfirm: true,
        },
    ];

    const handleActionClick = (action: ActionConfig) => {
        if (action.needsConfirm && confirmingId !== action.id) {
            setConfirmingId(action.id);
            return;
        }

        action.action();
        setConfirmingId(null);
        onClose();
    };

    return (
        <div
            ref={containerRef}
            className="absolute mt-[2cqw] z-50 w-[20cqw]
            bg-primary rounded-[1cqw] shadow-default border border-hint/10 p-[0.5cqw]
            flex flex-col gap-[0.2cqw]"
        >
            {ACTIONS.map((action) => {
                const isConfirming = confirmingId === action.id;
                return (
                    <button
                        key={action.id}
                        type="button"
                        onClick={() => handleActionClick(action)}
                        onMouseLeave={() => isConfirming && setConfirmingId(null)}
                        className={`flex items-center gap-[0.9cqw] px-[1cqw] py-[0.9cqw] rounded-[0.7cqw]
                        font-default font-medium text-addLesson-small text-left transition-colors duration-150
                        ${isConfirming
                                ? "bg-error/10 text-error"
                                : action.destructive
                                    ? "text-error hover:bg-error/8"
                                    : "text-text hover:bg-hint/10"}`}
                    >
                        <action.Icon className="w-[1.5cqw] h-[1.5cqw] shrink-0" />
                        <span className="flex-1">
                            {isConfirming ? t("AddLesson.CardManagement.Toolbar.ConfirmRemoveAll") : t(action.labelKey)}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

export function DotsIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <circle cx="5" cy="12" r="1.8" fill="currentColor" />
            <circle cx="12" cy="12" r="1.8" fill="currentColor" />
            <circle cx="19" cy="12" r="1.8" fill="currentColor" />
        </svg>
    );
}

function EraserTermIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path
                d="M7 21H4l-1-1a1 1 0 0 1 0-1.4l11-11a2 2 0 0 1 2.8 0l3.6 3.6a2 2 0 0 1 0 2.8l-8 8H7z"
                stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"
            />
            <path d="M13 8l4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M3 21h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
    );
}

function EraserDefinitionIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path
                d="M7 21H4l-1-1a1 1 0 0 1 0-1.4l11-11a2 2 0 0 1 2.8 0l3.6 3.6a2 2 0 0 1 0 2.8l-8 8H7z"
                stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"
            />
            <path d="M13 8l4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M3 19h4M3 21h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
    );
}

function TrashEmptyIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M4 7h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M6 7l1 12.5A2 2 0 0 0 9 21h6a2 2 0 0 0 2-1.98L18 7" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M10.5 11.5v5M13.5 11.5v5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="0.5 2.5" />
        </svg>
    );
}

 function TrashIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M4 7h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M6 7l1 12.5A2 2 0 0 0 9 21h6a2 2 0 0 0 2-1.98L18 7" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
    );
} 

function DuplicateIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.7" />
            <path d="M9 21h9a2 2 0 0 0 2-2v-9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M6.5 9.5l3 3M9.5 9.5l-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}

 function SortIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M4 6h10M4 12h7M4 18h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M17 4v16M17 4l-3.5 3.5M17 4l3.5 3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function useConfirmingId() {
    return useState<string | null>(null);
}