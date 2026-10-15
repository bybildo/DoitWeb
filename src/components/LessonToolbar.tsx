import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import TrashIcon from "./icons/trash";
import EditIcon from "./icons/edit";
import CopyIcon from "./icons/copy";
import { ExportIcon } from "./icons/export";
import AccessIcon from "./icons/access";
import AddToCollection from "./AddToCollection";
import FolderIcon from "./icons/folder";
import AddToFolderIcon from "./icons/addToFolder";

type ActionConfig = {
    id: string;
    labelKey: string;
    Icon: React.ComponentType<{ className?: string }>;
    action: () => void;
    visible: boolean;
    destructive?: boolean;
    needsConfirm?: boolean;
    keepOpen?: boolean;
};

type Props = {
    lessonId: string;

    isShowCopy: boolean;
    isAuthor: boolean;
    isShowAccess: boolean;

    onClose: () => void;
    onEdit: () => void;
    onDuplicate: () => void;
    onExport: () => void;
    onAccess: () => void;
    onDelete: () => void;
};

export default function LessonToolbar({ lessonId, isShowCopy, isAuthor, isShowAccess, onClose, onEdit, onDuplicate, onExport, onAccess, onDelete }: Props) {
    const { t } = useTranslation();

    const [isAddToCollectionOpen, setIsAddToCollectionOpen] = useState(false);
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
            id: "collection",
            labelKey: "Lesson.Toolbar.Collection",
            Icon: AddToFolderIcon,
            action: () => setIsAddToCollectionOpen(true),
            visible: true,
            keepOpen: true,
        },
        {
            id: "edit",
            labelKey: "Lesson.Toolbar.Edit",
            Icon: EditIcon,
            action: onEdit,
            visible: isAuthor,
        },
        {
            id: "duplicate",
            labelKey: "Lesson.Toolbar.Duplicate",
            Icon: CopyIcon,
            action: onDuplicate,
            visible: isShowCopy,
        },
        {
            id: "access",
            labelKey: "Lesson.Toolbar.Access",
            Icon: AccessIcon,
            action: onAccess,
            visible: isAuthor && isShowAccess,
        },
        {
            id: "export",
            labelKey: "Lesson.Toolbar.Export",
            Icon: ExportIcon,
            action: onExport,
            visible: true,
        },
        {
            id: "delete",
            labelKey: "Lesson.Toolbar.Delete",
            Icon: TrashIcon,
            action: onDelete,
            visible: isAuthor,
            destructive: true,
            needsConfirm: true,
        },
    ];

    const visibleActions = ACTIONS.filter(action => action.visible);

    const handleActionClick = (action: ActionConfig) => {
        if (action.needsConfirm && confirmingId !== action.id) {
            setConfirmingId(action.id);
            return;
        }

        action.action();
        setConfirmingId(null);
        if (!action.keepOpen) onClose();
    };

    return (
        <div
            ref={containerRef}
            className="relative z-50 w-[20cqw] bg-primary rounded-[1cqw] shadow-default border border-hint/10 p-[0.5cqw] flex flex-col gap-[0.2cqw]"
        >
            {visibleActions.map((action) => {
                const isConfirming = confirmingId === action.id;
                return (
                    <button
                        key={action.id}
                        type="button"
                        onClick={() => handleActionClick(action)}
                        onMouseLeave={() => isConfirming && setConfirmingId(null)}
                        className={`flex items-center gap-[0.9cqw] px-[1cqw] py-[0.9cqw] rounded-[0.7cqw]
                        font-default font-medium text-addLesson-small text-left transition-colors duration-150
                        ${action.id === "collection" && isAddToCollectionOpen ? "bg-accent/10!" : ""}
                        ${isConfirming
                                ? "bg-error/10 text-error"
                                : action.destructive
                                    ? "text-error hover:bg-error/8"
                                    : "text-text hover:bg-hint/10"}`}
                    >
                        <action.Icon className="w-[1.5cqw] h-[1.5cqw] shrink-0" />
                        <span className="flex-1">
                            {isConfirming ? t("Lesson.Toolbar.ConfirmDelete") : t(action.labelKey)}
                        </span>
                    </button>
                );
            })}

            {isAddToCollectionOpen && (
                <AddToCollection
                    lessonId={lessonId}
                    onClose={() => setIsAddToCollectionOpen(false)}
                    className="right-full! left-auto! top-0! mr-[8px]"
                />
            )}
        </div>
    );
}