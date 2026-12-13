import { useState } from "react";
import { useTranslation } from "react-i18next";
import AccountInformationSetting from "./AccountInformationSetting";
import { FsrsSetting } from "./FsrsSettings";

type SectionId =
    | "account" | "privacy" | "fsrs" | "notifications"
    | "language" | "system" | "support";

type SectionConfig = {
    id: SectionId;
    labelKey: string;
    descriptionKey: string;
    Icon: React.ComponentType<{ className?: string }>;
};

const SECTIONS: SectionConfig[] = [
    { id: "account", labelKey: "Settings.Sections.Account.Label", descriptionKey: "Settings.Sections.Account.Description", Icon: PersonIcon },
    { id: "privacy", labelKey: "Settings.Sections.Privacy.Label", descriptionKey: "Settings.Sections.Privacy.Description", Icon: LockIcon },
    { id: "fsrs", labelKey: "Settings.Sections.Fsrs.Label", descriptionKey: "Settings.Sections.Fsrs.Description", Icon: GraduationCapIcon },
    { id: "notifications", labelKey: "Settings.Sections.Notifications.Label", descriptionKey: "Settings.Sections.Notifications.Description", Icon: BellIcon },
    { id: "language", labelKey: "Settings.Sections.Language.Label", descriptionKey: "Settings.Sections.Language.Description", Icon: GlobeIcon },
    { id: "system", labelKey: "Settings.Sections.System.Label", descriptionKey: "Settings.Sections.System.Description", Icon: MonitorIcon },
    { id: "support", labelKey: "Settings.Sections.Support.Label", descriptionKey: "Settings.Sections.Support.Description", Icon: HelpCircleIcon },
];

export default function MenuSetingPage() {
    const { t } = useTranslation();
    const [activeSection, setActiveSection] = useState<SectionId>("account");
    
    return (
        <div className="min-h-screen bg-background px-lessonCS-large py-lessonCS-large">
            <div className="max-w-[1100px] mx-auto flex flex-col gap-lessonG-large">
                <div className="flex flex-col gap-lessonG-small">
                    <h1 className="text-lesson-header font-bold text-text">
                        {t("Settings.Title")}
                    </h1>
                    <p className="text-lesson-default text-hint">
                        {t("Settings.Subtitle")}
                    </p>
                </div>

                <div className="flex flex-row gap-lessonG-large items-start">
                    <nav className="w-[280px] shrink-0 bg-primary rounded-lesson-large shadow-default p-lessonSS-medium
                    flex flex-col gap-[2px]">
                        {SECTIONS.map(({ id, labelKey, descriptionKey, Icon }) => {
                            const active = activeSection === id;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => setActiveSection(id)}
                                    className={`flex items-start gap-lessonG-regular text-left rounded-lesson-medium
                                    px-lessonSS-medium py-lessonSS-medium transition-colors duration-150
                                    ${active ? "bg-accent/8" : "hover:bg-hint/5"}`}
                                >
                                    <Icon className={`w-[20px] h-[20px] mt-[2px] shrink-0 ${active ? "text-accent" : "text-hint"}`} />
                                    <div className="flex flex-col gap-[2px]">
                                        <span className={`text-lesson-default font-semibold ${active ? "text-accent" : "text-text"}`}>
                                            {t(labelKey)}
                                        </span>
                                        <span className="text-lesson-small text-hint leading-snug">
                                            {t(descriptionKey)}
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </nav>

                    <div className="flex-1 flex flex-col gap-lessonG-large">
                        {activeSection === "account" && <AccountInformationSetting />}
                        {activeSection === "fsrs" && <FsrsSetting />}
                        {activeSection !== "account" && activeSection !== "fsrs" && (
                            <div className="bg-primary rounded-lesson-large shadow-default p-lessonCS-large">
                                <p className="text-lesson-default text-hint">
                                    {t("Settings.SectionPlaceholder")}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function PersonIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.7" />
            <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
    );
}

function LockIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.7" />
            <path d="M8 11V7a4 4 0 1 1 8 0v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
    );
}

function GraduationCapIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3 2 8l10 5 10-5-10-5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M21 9v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
    );
}

function BellIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M6 8a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 12 6 8z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M9.5 17a2.5 2.5 0 0 0 5 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
    );
}

function GlobeIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
            <path d="M3 12h18M12 3c2.5 2.7 3.8 6 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-6-3.8-9s1.3-6.3 3.8-9z"
                stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
    );
}

function MonitorIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="4" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
            <path d="M8 20h8M12 16v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
    );
}

function HelpCircleIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
            <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 .8-1 1.7"
                stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="17" r="0.9" fill="currentColor" />
        </svg>
    );
}