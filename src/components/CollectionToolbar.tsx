import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import TrashIcon from "./icons/trash";
import EditIcon from "./icons/edit";
import AccessIcon from "./icons/access";
import FolderIcon from "./icons/folder";
import { PrivacyType } from "@api/dtos";

type ActionConfig = {
    id: string;
    labelKey: string;
    Icon: React.ComponentType<{ className?: string }>;
    action: () => void;
    destructive?: boolean;
    needsConfirm?: boolean;
    visible: boolean;
};

type Props = {
    isAuthor: boolean;
    privacy: PrivacyType;

    onClose: () => void;
    onAddToCollection: () => void;
    onEdit: () => void;
    onPrivacy: () => void;
    onDelete: () => void;
};

export default function CollectionToolbar({
    isAuthor,
    privacy,
    onClose,
    onAddToCollection,
    onEdit,
    onPrivacy,
    onDelete,
}: Props) {
    const { t } = useTranslation();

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
            id: "addToCollection",
            labelKey: "Collection.Toolbar.AddToCollection",
            Icon: FolderIcon,
            action: onAddToCollection,
            visible: isAuthor
        },
        {
            id: "edit",
            labelKey: "Collection.Toolbar.Edit",
            Icon: EditIcon,
            action: onEdit,
            visible: isAuthor
        },
        {
            id: "privacy",
            labelKey: "Collection.Toolbar.Privacy",
            Icon: AccessIcon,
            action: onPrivacy,
            visible: isAuthor && (privacy === PrivacyType.ByPassword || privacy === PrivacyType.ByLink || privacy === PrivacyType.ByUsername)
        },
        {
            id: "delete",
            labelKey: "Collection.Toolbar.Delete",
            Icon: TrashIcon,
            action: onDelete,
            destructive: true,
            needsConfirm: true,
            visible: isAuthor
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
            className="relative z-50 w-[20cqw] bg-primary rounded-[1cqw] shadow-default border border-hint/10 p-[0.5cqw] flex flex-col gap-[0.2cqw]"
        >
            {ACTIONS.map((action) => {
                const isConfirming = confirmingId === action.id;
                return (
                    action.visible &&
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
                            {isConfirming ? t("Collection.Toolbar.ConfirmDelete") : t(action.labelKey)}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}