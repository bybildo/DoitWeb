import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Lock, CheckCircle2, Trophy, Sparkles, EyeOff } from "lucide-react";
import { getAchievementCardMeta } from "@constants/achievements.config";
import type { UserAchievementResponse } from "@api/dtos";
import { DateFormatter } from "@utils/DateFormatter";
import { useAchievementsLoader } from "@hooks/AchievementQueryHooks";

type FilterType = "All" | "Unlocked" | "Locked";

export default function AchievementPage() {
    const { data: achievements = [], isLoading, isError } = useAchievementsLoader();
    const { t } = useTranslation();
    const [filter, setFilter] = useState<FilterType>("All");

    const stats = useMemo(() => {
        const total = achievements.length;
        const unlocked = achievements.filter((a) => a.isUnlocked).length;
        const percent = total > 0 ? Math.round((unlocked / total) * 100) : 0;
        return { total, unlocked, percent };
    }, [achievements]);

    const filteredAchievements = useMemo(() => {
        const list = achievements.filter((item) => {
            if (filter === "Unlocked") return item.isUnlocked;
            if (filter === "Locked") return !item.isUnlocked;
            return true;
        });

        return [...list].sort((a, b) => {
            if (a.isUnlocked !== b.isUnlocked) return a.isUnlocked ? -1 : 1;
            if (a.isSecret !== b.isSecret) return a.isSecret ? 1 : -1;
            return b.currentProgress - a.currentProgress;
        });
    }, [achievements, filter]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background p-8">
                <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
                    <div className="h-32 rounded-large bg-primary-negative-500/40" />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {Array.from({ length: 6 }).map((_, idx) => (
                            <div key={idx} className="h-52 rounded-large bg-primary shadow-default" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-8">
                <div className="card-style items-center text-center max-w-md">
                    <p className="text-base font-semibold text-primary-800">
                        {t("Achievements.Page.LoadError")}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-text p-6 md:p-8 font-default">
            <div className="max-w-6xl mx-auto space-y-7">
                {/* Верхній банер: чистий загальний прогрес без рамок + фільтри */}
                <div className="relative overflow-hidden rounded-large bg-gradient-to-r from-primary-negative-400/70 via-primary-negative-500/50 to-white p-6 border border-primary-200/40 shadow-default-light flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-primary-200/20 border border-primary-200/50 flex items-center justify-center shrink-0">
                            <Trophy className="w-7 h-7 text-primary-500" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-primary-900">
                                {t("Achievements.Page.Title")}
                            </h1>
                            <p className="text-sm text-primary-500 mt-0.5">
                                {t("Achievements.Page.UnlockedCount", {
                                    unlocked: stats.unlocked,
                                    total: stats.total,
                                })}
                            </p>
                        </div>
                    </div>

                    {/* Загальний прогрес-бар без рамок + перемикач фільтрів */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                        <div className="w-full sm:w-48">
                            <div className="flex justify-between text-xs font-semibold text-primary-700 mb-1.5">
                                <span>{t("Achievements.Page.TotalProgress")}</span>
                                <span>{stats.percent}%</span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-white/80 overflow-hidden border border-primary-200/30">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-primary-200 to-accent transition-all duration-500"
                                    style={{ width: `${stats.percent}%` }}
                                />
                            </div>
                        </div>

                        <div className="flex p-1 rounded-xl bg-white/80 border border-primary-200/30">
                            {(["All", "Unlocked", "Locked"] as FilterType[]).map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setFilter(tab)}
                                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                                        filter === tab
                                            ? "bg-primary-200 text-primary-900 shadow-xs"
                                            : "text-primary-500 hover:text-primary-900"
                                    }`}
                                >
                                    {t(`Achievements.Page.Filters.${tab}`)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Сітка карток */}
                {filteredAchievements.length === 0 ? (
                    <div className="card-style items-center justify-center py-16 text-center">
                        <p className="text-sm text-hint">{t("Achievements.Page.Empty")}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredAchievements.map((item, index) => (
                            <AchievementCard
                                key={item.code ?? `Secret-${index}`}
                                item={item}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function AchievementCard({ item }: { item: UserAchievementResponse }) {
    const { t } = useTranslation();
    const {
        icon: Icon,
        titleKey,
        descriptionKey,
        baseDescriptionKey,
        hasLevelDescription,
    } = getAchievementCardMeta(item);

    const isSecretLocked = item.isSecret && !item.isUnlocked;
    const isMaxed = item.isUnlocked && item.nextThreshold == null;

    const progressPercent = useMemo(() => {
        if (isSecretLocked) return 0;
        if (isMaxed) return 100;
        if (!item.nextThreshold || item.nextThreshold <= 0) return item.isUnlocked ? 100 : 0;

        return Math.min(100, Math.round((item.currentProgress / item.nextThreshold) * 100));
    }, [isSecretLocked, isMaxed, item.currentProgress, item.nextThreshold, item.isUnlocked]);

    return (
        <div
            className={`relative overflow-hidden flex flex-col justify-between rounded-large transition-all ${
                item.isUnlocked
                    ? "bg-primary border border-primary-200/55 shadow-default-light"
                    : item.isSecret
                        ? "bg-primary/65 border border-dashed border-primary-300/60 shadow-default"
                        : "bg-primary/75 border border-slate-200/80 shadow-default"
            }`}
        >
            {/* Верхня декоративна смужка */}
            <div
                className={`h-1.5 w-full ${
                    item.isUnlocked
                        ? item.isSecret
                            ? "bg-gradient-to-r from-accent via-primary-300 to-accent"
                            : "bg-gradient-to-r from-primary-200 via-accent to-primary-200"
                        : item.isSecret
                            ? "bg-primary-200/35"
                            : "bg-slate-200/70"
                }`}
            />

            <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                    {/* Шапка картки: медальйон + бейджі статусу */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                        <div
                            className={`relative flex items-center justify-center w-15 h-15 rounded-2xl border shrink-0 ${
                                item.isUnlocked
                                    ? "bg-gradient-to-br from-primary-negative-400 to-primary-negative-500/50 border-primary-200/60"
                                    : item.isSecret
                                        ? "bg-primary-negative-400/25 border-dashed border-primary-300/50"
                                        : "bg-slate-100/90 border-slate-200"
                            }`}
                        >
                            <Icon
                                className={`w-8 h-8 ${
                                    item.isUnlocked ? "text-primary-500" : "text-hint grayscale opacity-75"
                                }`}
                            />

                            {/* Бейдж поточного рівня біля іконки */}
                            {item.maxLevel > 1 && !isSecretLocked && (
                                <span
                                    className={`absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 text-[10px] font-bold leading-none rounded-md shadow-xs ${
                                        item.isUnlocked
                                            ? "bg-primary-200 text-primary-900"
                                            : "bg-slate-200 text-slate-600"
                                    }`}
                                >
                                    {item.unlockedLevel}/{item.maxLevel}
                                </span>
                            )}
                        </div>

                        <div className="flex flex-col items-end gap-1.5">
                            <div className="flex flex-wrap justify-end items-center gap-1.5">
                                {/* Позначка секретного досягнення */}
                                {item.isSecret && (
                                    <span
                                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold border ${
                                            item.isUnlocked
                                                ? "bg-accent/10 text-accent border-accent/25"
                                                : "bg-primary-negative-400/40 text-primary-600 border-primary-200/40"
                                        }`}
                                    >
                                        <EyeOff className="w-3 h-3" />
                                        {t("Achievements.Page.SecretBadge")}
                                    </span>
                                )}

                                {item.isUnlocked ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-primary-negative-400 text-primary-700 border border-primary-200/45">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                                        {t("Achievements.Page.Status.Unlocked")}
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-hint">
                                        <Lock className="w-3 h-3" />
                                        {t("Achievements.Page.Status.Locked")}
                                    </span>
                                )}
                            </div>

                            {/* Візуальні сегменти рівнів для багаторівневих ачівок */}
                            {item.maxLevel > 1 && !isSecretLocked && (
                                <div
                                    className="flex items-center gap-1"
                                    title={t("Achievements.Page.TierLabel", {
                                        current: item.unlockedLevel,
                                        max: item.maxLevel,
                                    })}
                                >
                                    {Array.from({ length: item.maxLevel }).map((_, lvlIdx) => {
                                        const isTierDone = lvlIdx < item.unlockedLevel;
                                        return (
                                            <span
                                                key={lvlIdx}
                                                className={`h-1.5 w-4 rounded-full transition-colors ${
                                                    isTierDone ? "bg-accent" : "bg-slate-200"
                                                }`}
                                            />
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Назва */}
                    <h3 className="text-base font-bold text-primary-900 leading-snug">
                        {t(titleKey)}
                    </h3>

                    {/* Загальний опис досягнення */}
                    <p className="text-xs text-primary-600/85 mt-1 leading-relaxed">
                        {t(baseDescriptionKey)}
                    </p>

                    {/* Опис конкретного рівня для багаторівневих досягнень */}
                    {hasLevelDescription && !isSecretLocked && (
                        <div className="mt-2.5 px-3 py-2 rounded-xl bg-primary-negative-400/50 border border-primary-200/35 flex items-start gap-2">
                            <Sparkles className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                            <p className="text-[11px] font-medium text-primary-800 leading-snug">
                                {t(descriptionKey)}
                            </p>
                        </div>
                    )}
                </div>

                {/* Нижня частина: прогрес до наступного порогу та дата */}
                <div className="mt-4 pt-3 border-t border-slate-100">
                    {!isSecretLocked ? (
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px] font-medium">
                                <span className="text-hint">
                                    {isMaxed
                                        ? t("Achievements.Page.MaxLevelReached")
                                        : t("Achievements.Page.Progress")}
                                </span>
                                <span className="font-bold text-primary-800">
                                    {isMaxed
                                        ? `${item.currentProgress}`
                                        : `${item.currentProgress} / ${item.nextThreshold}`}
                                </span>
                            </div>

                            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${
                                        item.isUnlocked
                                            ? "bg-gradient-to-r from-primary-200 to-accent"
                                            : "bg-primary-300/70"
                                    }`}
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                        </div>
                    ) : (
                        <p className="text-[11px] italic text-hint">
                            {t("Achievements.Page.SecretHint")}
                        </p>
                    )}

                    {item.isUnlocked && item.lastUnlockedAt && (
                        <p className="text-[11px] text-hint mt-2">
                            {t("Achievements.Page.UnlockedAt", {
                                date: DateFormatter.toAbsolute(item.lastUnlockedAt),
                            })}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}