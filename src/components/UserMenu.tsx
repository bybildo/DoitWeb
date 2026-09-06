import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import PersonIcon from "./icons/person";

type ActionConfig = {
    id: string;
    labelKey: string;
    Icon: React.ComponentType<{ className?: string }>;
    action: () => void;
    visible: boolean;
};

type Props = {
    onClose: () => void;
    onProfileClick: () => void;
};

export default function UserMenu({ onClose, onProfileClick }: Props) {
    const { t } = useTranslation();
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

        setTimeout(() => document.addEventListener("mousedown", handleClickOutside), 0);
        document.addEventListener("keydown", handleEscape);
        
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [onClose]);

    const ACTIONS: ActionConfig[] = [
        {
            id: "profile",
            labelKey: "Cap.UserMenu.Profile",
            Icon: PersonIcon, 
            action: onProfileClick,
            visible: true,
        },
    ];

    const visibleActions = ACTIONS.filter(action => action.visible);

    const handleActionClick = (action: ActionConfig) => {
        action.action();
        onClose();
    };

    return (
        <div
            ref={containerRef}
            className="absolute top-[4vw] right-[0.5vw] z-50 w-[12vw] bg-primary rounded-[0.8vw] shadow-default border border-hint/10 p-[0.4vw] flex flex-col gap-[0.2vw]"
            onClick={(e) => e.stopPropagation()}>
            {visibleActions.map((action) => (
                <button
                    key={action.id}
                    type="button"
                    onClick={() => handleActionClick(action)}
                    className="flex items-center gap-[0.8vw] px-[0.8vw] py-[0.7vw] rounded-[0.6vw]
                    font-default font-medium text-lesson-default text-left transition-colors duration-150
                    text-text hover:bg-hint/10">
                    <action.Icon className="w-[14px] h-[14px] shrink-0" />
                    <span className="flex-1">{t(action.labelKey)}</span>
                </button>
            ))}
        </div>
    );
}