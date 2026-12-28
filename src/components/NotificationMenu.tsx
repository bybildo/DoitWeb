import { useDeleteNotificationMutation, useMarkNotificationReadMutation, useNotificationsLoader } from "@hooks/NotificationQueryHooks";
import { resolveNotificationContent } from "config/notification.config";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import TrashIcon from "./icons/trash";

type Props = {
    onClose: () => void;
    triggerRef?: React.RefObject<HTMLElement | null>;
};

export default function NotificationMenu({ onClose, triggerRef }: Props) {
    const { t, i18n } = useTranslation();
    const [unreadOnly, setUnreadOnly] = useState(true);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [locallyReadIds, setLocallyReadIds] = useState<Set<number>>(new Set());
    const menuRef = useRef<HTMLDivElement>(null);

    const { data: notifications = [], isLoading } = useNotificationsLoader(
        { unreadOnly, skip: 0, take: 15 },
        true
    );

    const { markAsRead } = useMarkNotificationReadMutation();
    const { remove } = useDeleteNotificationMutation();

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (
                menuRef.current?.contains(target) ||
                triggerRef?.current?.contains(target)
            ) {
                return;
            }
            onClose();
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose, triggerRef]);

    const currentLang = i18n.resolvedLanguage ?? i18n.language ?? "en";

    const handleTabChange = (nextUnreadOnly: boolean) => {
        setUnreadOnly(nextUnreadOnly);
        setSelectedId(null);
        setLocallyReadIds(new Set());
    };

    const handleSelect = (id: number | undefined, isAlreadyRead: boolean) => {
        if (!id) return;
        setSelectedId(id);

        if (!isAlreadyRead && !locallyReadIds.has(id)) {
            setLocallyReadIds((prev) => new Set(prev).add(id));
            markAsRead(id);
        }
    };

    const selectedItem = notifications.find((n) => n.id === selectedId) ?? null;
    const selectedContent = selectedItem
        ? resolveNotificationContent(selectedItem, currentLang, t)
        : null;

    return (
        <div
            ref={menuRef}
            className="absolute right-0 top-[2.4vw] w-[36vw] h-[25vw] flex flex-col rounded-[0.8vw] border border-black/10 bg-white shadow-default z-51 overflow-hidden"
        >
            {/* Шапка */}
            <div className="flex items-center justify-between px-[1vw] py-[0.7vw] border-b border-black/10 shrink-0">
                <span className="text-[0.9vw] font-semibold text-text/95 select-none">
                    {t("Notifications.Title")}
                </span>

                <div className="flex items-center gap-[0.3vw] text-[0.75vw]">
                    <button
                        type="button"
                        onClick={() => handleTabChange(true)}
                        className={`px-[0.55vw] py-[0.22vw] rounded-[0.4vw] transition-colors cursor-pointer ${
                            unreadOnly
                                ? "bg-accent/15 text-accent font-medium"
                                : "text-text/50 hover:text-text/80"
                        }`}
                    >
                        {t("Notifications.Tabs.Unread")}
                    </button>
                    <button
                        type="button"
                        onClick={() => handleTabChange(false)}
                        className={`px-[0.55vw] py-[0.22vw] rounded-[0.4vw] transition-colors cursor-pointer ${
                            !unreadOnly
                                ? "bg-accent/15 text-accent font-medium"
                                : "text-text/50 hover:text-text/80"
                        }`}
                    >
                        {t("Notifications.Tabs.All")}
                    </button>
                </div>
            </div>

            {/* Основна частина */}
            {isLoading ? (
                <div className="flex-1 flex items-center justify-center text-[0.8vw] text-text/50">
                    {t("Notifications.Loading")}
                </div>
            ) : notifications.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-[0.8vw] text-text/50 select-none">
                    {unreadOnly
                        ? t("Notifications.Empty.Unread")
                        : t("Notifications.Empty.All")}
                </div>
            ) : (
                <div className="flex-1 flex min-h-0">
                    {/* Ліва колонка: ячейки з title, датою і TrashIcon на активній */}
                    <div className="w-[44%] border-r border-black/10 overflow-y-auto p-[0.45vw] space-y-[0.3vw]">
                        {notifications.map((item) => {
                            const { title } = resolveNotificationContent(item, currentLang, t);
                            const isRead = Boolean(item.isRead) || (item.id != null && locallyReadIds.has(item.id));
                            const isSelected = item.id === selectedId;

                            return (
                                <div
                                    key={item.id}
                                    onClick={() => handleSelect(item.id, Boolean(item.isRead))}
                                    className={`flex items-center justify-between gap-[0.4vw] rounded-[0.5vw] px-[0.65vw] py-[0.55vw] transition-colors cursor-pointer border ${
                                        isSelected
                                            ? "bg-accent/10 border-accent/30"
                                            : isRead
                                              ? "border-transparent hover:bg-black/[0.03] opacity-65"
                                              : "border-black/5 bg-black/[0.02] hover:bg-black/[0.05]"
                                    }`}
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-[0.35vw]">
                                            {!isRead && (
                                                <span className="w-[0.38vw] h-[0.38vw] rounded-full bg-accent shrink-0" />
                                            )}
                                            <p className={`text-[0.8vw] truncate ${isRead ? "font-normal text-text/80" : "font-semibold text-text/95"}`}>
                                                {title}
                                            </p>
                                        </div>

                                        {item.createdAt && (
                                            <p className="mt-[0.2vw] text-[0.66vw] text-text/45">
                                                {new Date(item.createdAt).toLocaleString(
                                                    currentLang === "uk" ? "uk-UA" : "en-US",
                                                    {
                                                        day: "2-digit",
                                                        month: "short",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    }
                                                )}
                                            </p>
                                        )}
                                    </div>

                                    {isSelected && item.id && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedId(null);
                                                remove(item.id!);
                                            }}
                                            title={t("Notifications.Actions.Delete")}
                                            className="p-[0.25vw] rounded-[0.35vw] text-text/45 hover:text-error hover:bg-error/10 transition-colors shrink-0 cursor-pointer"
                                        >
                                            <TrashIcon className="w-[0.85vw] h-[0.85vw]" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Права колонка: лише текст відкритого сповіщення */}
                    <div className="flex-1 flex flex-col p-[0.9vw] overflow-y-auto">
                        {selectedContent ? (
                            <div className="text-[0.82vw] text-text/85 leading-relaxed whitespace-pre-line">
                                {selectedContent.body}
                            </div>
                        ) : (
                            <div className="flex-1 flex items-center justify-center text-[0.78vw] text-text/40 select-none text-center px-[1vw]">
                                {t("Notifications.SelectPrompt")}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}