import { Outlet, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Sparkles, EyeOff } from "lucide-react";
import { useGlobalBuild } from "@contexts/GlobalContext";
import { getAchievementNotification } from "@constants/achievements.config";

export default function AchievementLayout() {
    const { allAchievements, removeAchievement } = useGlobalBuild();
    const { t } = useTranslation();
    const navigate = useNavigate();

    const handleNotificationClick = (id: string) => {
        removeAchievement(id);
        navigate("/Achievement");
    };

    return (
        <div className="relative min-h-screen">
            {allAchievements.length > 0 && (
                <div className="fixed top-6 left-menu! ml-6 z-52 flex flex-col gap-3 pointer-events-none">
                    {allAchievements.map((ach) => {
                        const { icon: Icon, titleKey, notificationKey } = getAchievementNotification(ach);

                        return (
                            <div
                                key={ach.id}
                                role="button"
                                tabIndex={0}
                                onClick={() => handleNotificationClick(ach.id)}
                                onMouseLeave={() => removeAchievement(ach.id)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        handleNotificationClick(ach.id);
                                    }
                                }}
                                className="pointer-events-auto relative overflow-hidden flex items-start gap-3.5 w-90 p-3.5 pl-4 rounded-2xl
                                    bg-gradient-to-r from-primary-negative-400 via-primary-negative-500/85 to-white/95
                                    text-primary-800 border border-primary-200/60 shadow-default-light backdrop-blur-md cursor-pointer
                                    animate-in fade-in slide-in-from-top-4 zoom-in-95 duration-300 ease-out"
                            >
                                {/* Ліва вертикальна акцентна смужка */}
                                <div
                                    className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-primary-200 to-accent`}
                                />

                                {/* Іконка + бейдж рівня */}
                                <div
                                    className="relative flex items-center justify-center w-13 h-13 rounded-2xl bg-white/80 border border-primary-200/45 shadow-xs shrink-0 mt-0.5"
                                >
                                    <Icon className="w-8 h-8 text-primary-500" />
                                    {ach.level > 1 && (
                                        <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 text-[10px] font-bold leading-none rounded-md bg-accent text-white shadow-xs">
                                            {t("Achievements.Notification.Level", { level: ach.level })}
                                        </span>
                                    )}
                                </div>

                                {/* Текстова частина */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent mb-0.5">
                                        {ach.isSecret ? (
                                            <>
                                                <EyeOff className="w-3.5 h-3.5 shrink-0 text-accent" />
                                                <span>{t("Achievements.Notification.SecretUnlocked")}</span>
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles className="w-3 h-3 shrink-0 text-primary-200" />
                                                <span>{t("Achievements.Notification.Unlocked")}</span>
                                            </>
                                        )}
                                    </div>

                                    <p className="text-sm font-bold text-primary-900 leading-snug">
                                        {t(titleKey)}
                                    </p>

                                    <p className="text-xs text-primary-600/90 mt-1 leading-relaxed break-words">
                                        {t(notificationKey)}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <main className="ml-menu!">
                <Outlet />
            </main>
        </div>
    );
}