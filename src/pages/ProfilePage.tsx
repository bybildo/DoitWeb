import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LessonList from "@components/LessonList";
import FlameIcon from "@components/icons/flameIcons";
import { FlameStatus, LessonSortType, type CalendarFlameStatusResponse, type FlameProfileResponse } from "@api/dtos";
import { useProfileShortListLoader } from "@hooks/LessonsQueryHooks";
import { useGetUserInfoAsync, useStreakCalendarInfoAsync, useStreakProfileInfoAsync, } from "@hooks/UserQueryHools";
import { useGlobalBuild } from "@contexts/GlobalContext";
import UserStatisticsSection from "@components/UserStatisticsSection";

const SORT_OPTIONS: { value: LessonSortType; labelKey: string }[] = [
    { value: LessonSortType.Newest, labelKey: "Profile.Lessons.Sort.Newest" },
    { value: LessonSortType.Popular, labelKey: "Profile.Lessons.Sort.Popular" },
    { value: LessonSortType.Oldest, labelKey: "Profile.Lessons.Sort.Oldest" },
];

const WEEK_DAY_KEYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function getStatusKey(status: FlameStatus): string {
    switch (status) {
        case FlameStatus.Spark:
            return "Spark";
        case FlameStatus.Flame:
            return "Flame";
        case FlameStatus.MaxFlame:
            return "MaxFlame";
        case FlameStatus.Frozen:
            return "Frozen";
        default:
            return "None";
    }
}

function formatMonthDate(year: number, monthIndex: number): string {
    const m = String(monthIndex + 1).padStart(2, "0");
    return `${year}-${m}-01`;
}

type ProfilePageProps = {
    type?: "me" | "other";
};

export default function ProfilePage({ type }: ProfilePageProps) {
    const { t } = useTranslation();
    const { userEntryInfo } = useGlobalBuild();

    const { userId: paramUserId } = useParams<{ userId: string }>();
    const userId = type === "me" ? userEntryInfo?.id : paramUserId;

    const [sortType, setSortType] = useState<LessonSortType>(LessonSortType.Newest);

    const { data: user, isPending: isUserPending, isError: isUserError } = useGetUserInfoAsync(userId!);
    const { data: streakProfile, isPending: isStreakPending } = useStreakProfileInfoAsync(
        type === "me" ? undefined : userId,
        Boolean(userId)
    );

    const { data: recentLessons } = useProfileShortListLoader(
        {
            userId: userId!,
            sortType,
            limit: 8,
        },
        type === "other" && !!userId
    );

    if (isUserError) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <p className="text-lesson-default text-hint">{t("Profile.User.NotFound")}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background px-lessonCS-large py-lessonCS-large">
            <div className="max-w-[1100px] mx-auto flex flex-col gap-lessonG-large">
                <ProfileHeader
                    name={user?.name}
                    username={user?.username}
                    imageUrl={user?.imageUrl}
                    isLoading={isUserPending}
                    streakProfile={streakProfile}
                    isStreakLoading={isStreakPending}
                />

                {type === "me" && (
                    <UserStatisticsSection
                        calendarSlot={
                            <StreakCalendarCard
                                initialStatuses={streakProfile?.calendarStatuses ?? undefined}
                            />
                        }
                    />
                )}

                {type === "other" && (
                    <div className="flex flex-col gap-lessonG-medium">
                        <div className="flex items-center justify-end">
                            <SortSwitcher value={sortType} onChange={setSortType} />
                        </div>

                        <LessonList
                            className="w-full"
                            title=""
                            lessonsList={recentLessons}
                            type="lesson"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

type SortSwitcherProps = {
    value: LessonSortType;
    onChange: (value: LessonSortType) => void;
};

function SortSwitcher({ value, onChange }: SortSwitcherProps) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center gap-[3px] rounded-lesson-medium bg-hint/10 p-[3px]">
            {SORT_OPTIONS.map((option) => {
                const active = value === option.value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        className={`select-none rounded-lesson-small px-lessonSS-medium py-[6px]
                        text-lesson-small font-semibold transition-colors
                        ${active ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                    >
                        {t(option.labelKey)}
                    </button>
                );
            })}
        </div>
    );
}

type ProfileHeaderProps = {
    name: string | undefined;
    username: string | undefined;
    imageUrl: string | undefined;
    isLoading: boolean;
    streakProfile: FlameProfileResponse | undefined;
    isStreakLoading: boolean;
};

function ProfileHeader({
    name,
    username,
    imageUrl,
    isLoading,
    streakProfile,
    isStreakLoading,
}: ProfileHeaderProps) {
    return (
        <div className="bg-primary rounded-lesson-large shadow-default p-lessonCS-large flex items-center justify-between gap-lessonG-large">
            <div className="flex items-center gap-lessonG-large min-w-0">
                <div className="relative w-[96px] h-[96px] rounded-full bg-hint/10 overflow-hidden shrink-0">
                    {isLoading ? (
                        <div className="w-full h-full animate-pulse bg-hint/15" />
                    ) : imageUrl ? (
                        <img src={imageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <PersonIcon className="w-[40px] h-[40px] text-hint" />
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-[4px] min-w-0">
                    {isLoading ? (
                        <>
                            <div className="h-[22px] w-[180px] rounded-lesson-small bg-hint/15 animate-pulse" />
                            <div className="h-[16px] w-[120px] rounded-lesson-small bg-hint/10 animate-pulse mt-[4px]" />
                        </>
                    ) : (
                        <>
                            <h1 className="text-lesson-header font-bold text-text truncate">
                                {name}
                            </h1>
                            <p className="text-lesson-default text-hint truncate">
                                @{username}
                            </p>
                        </>
                    )}
                </div>
            </div>

            <ProfileStreakBadge profile={streakProfile} isLoading={isStreakLoading} />
        </div>
    );
}

function ProfileStreakBadge({
    profile,
    isLoading,
}: {
    profile: FlameProfileResponse | undefined;
    isLoading: boolean;
}) {
    const { t } = useTranslation();

    if (isLoading || !profile) {
        return (
            <div className="h-[36px] w-[64px] rounded-lesson-small bg-hint/10 animate-pulse shrink-0" />
        );
    }

    const items = [
        { status: FlameStatus.MaxFlame, key: "MaxFlame", count: profile.maxFlameCount },
        { status: FlameStatus.Flame, key: "Flame", count: profile.flameCount },
        { status: FlameStatus.Spark, key: "Spark", count: profile.sparkCount },
    ].filter((item) => item.count > 0);

    const canShowDetails = profile.currentStreakCount > 1 && items.length >= 2;

    return (
        <div className="relative group shrink-0">
            {/* Тільки вогник + число, без рамки й фону */}
            <div
                className={`flex items-center gap-[6px] select-none transition-transform duration-200 ease-out ${canShowDetails ? "cursor-default group-hover:scale-105" : ""
                    }`}
            >
                <FlameIcon
                    status={profile.currentStatusType}
                    className={`w-[32px] h-[32px] transition-transform duration-300 ease-out ${canShowDetails ? "group-hover:scale-110 group-hover:-rotate-6" : ""
                        }`}
                />
                <span className="text-[22px] font-bold text-text tabular-nums leading-none">
                    {profile.currentStreakCount}
                </span>
            </div>

            {/* Детальне меню тільки якщо стрік > 1 і є типи з кількістю > 1 */}
            {canShowDetails && (
                <div
                    className="pointer-events-none absolute right-0 top-[calc(100%+10px)] w-[195px]
                     bg-primary rounded-lesson-medium border border-hint/15 shadow-default p-[12px] z-40
                     opacity-0 translate-y-[-6px] scale-95
                     transition-all duration-200 ease-out
                     group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100"
                >
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-hint mb-[8px]">
                        {t("Profile.Streak.BreakdownTitle")}
                    </p>
                    <div className="flex flex-col gap-[6px]">
                        {items.map((item) => (
                            <div
                                key={item.key}
                                className="flex items-center justify-between text-lesson-small"
                            >
                                <div className="flex items-center gap-[8px]">
                                    <FlameIcon status={item.status} className="w-[18px] h-[18px]" />
                                    <span className="text-text/85">
                                        {t(`Streak.Flames.${item.key}`)}
                                    </span>
                                </div>
                                <span className="font-semibold text-text tabular-nums">
                                    {item.count}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function StreakCalendarCard({
    initialStatuses,
}: {
    initialStatuses?: CalendarFlameStatusResponse[];
}) {
    const { t, i18n } = useTranslation();
    const now = useMemo(() => new Date(), []);
    const [viewDate, setViewDate] = useState(() => ({
        year: now.getFullYear(),
        month: now.getMonth(),
    }));

    const isCurrentMonth =
        viewDate.year === now.getFullYear() && viewDate.month === now.getMonth();

    const dateParam = formatMonthDate(viewDate.year, viewDate.month);
    const { data: fetchedMonth, isFetching } = useStreakCalendarInfoAsync(
        dateParam,
        !isCurrentMonth
    );

    const monthStatuses = isCurrentMonth ? initialStatuses ?? [] : fetchedMonth ?? [];

    const statusByDate = useMemo(() => {
        const map = new Map<string, FlameStatus>();
        for (const item of monthStatuses) {
            map.set(item.date, item.flameStatus);
        }
        return map;
    }, [monthStatuses]);

    const daysInMonth = new Date(viewDate.year, viewDate.month + 1, 0).getDate();
    const firstDayOffset = (new Date(viewDate.year, viewDate.month, 1).getDay() + 6) % 7;

    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
        now.getDate()
    ).padStart(2, "0")}`;

    const monthTitle = new Intl.DateTimeFormat(i18n.language, {
        month: "long",
        year: "numeric",
    }).format(new Date(viewDate.year, viewDate.month, 1));

    const handlePrev = () => {
        setViewDate((prev) =>
            prev.month === 0 ? { year: prev.year - 1, month: 11 } : { ...prev, month: prev.month - 1 }
        );
    };

    const handleNext = () => {
        if (isCurrentMonth) return;
        setViewDate((prev) =>
            prev.month === 11 ? { year: prev.year + 1, month: 0 } : { ...prev, month: prev.month + 1 }
        );
    };

    return (
        <div className="w-full max-w-[330px] h-full bg-primary rounded-lesson-large shadow-default p-[16px] flex flex-col justify-between gap-[10px]">
            <div className="flex items-center justify-between px-[2px]">
                <h2 className="text-[14px] font-semibold text-text capitalize">
                    {monthTitle}
                </h2>
                <div className="flex items-center gap-[4px]">
                    <button
                        type="button"
                        onClick={handlePrev}
                        aria-label={t("Profile.Streak.PrevMonth")}
                        className="w-[26px] h-[26px] rounded-full text-hint hover:text-text
                         hover:bg-hint/10 transition-colors cursor-pointer flex items-center justify-center text-[16px] leading-none"
                    >
                        ‹
                    </button>
                    <button
                        type="button"
                        onClick={handleNext}
                        disabled={isCurrentMonth}
                        aria-label={t("Profile.Streak.NextMonth")}
                        className="w-[26px] h-[26px] rounded-full text-hint hover:text-text
                         hover:bg-hint/10 transition-colors cursor-pointer flex items-center justify-center text-[16px] leading-none
                         disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        ›
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-[4px] text-center">
                {WEEK_DAY_KEYS.map((day) => (
                    <span key={day} className="text-[11px] text-hint/60 font-medium">
                        {t(`Streak.WeekDays.${day}`)}
                    </span>
                ))}
            </div>

            <div
                className={`grid grid-cols-7 gap-[4px] transition-opacity duration-200 ${isFetching ? "opacity-45" : "opacity-100"
                    }`}
            >
                {Array.from({ length: firstDayOffset }).map((_, i) => (
                    <div key={`empty-${i}`} />
                ))}

                {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const dateStr = `${viewDate.year}-${String(viewDate.month + 1).padStart(
                        2,
                        "0"
                    )}-${String(dayNum).padStart(2, "0")}`;
                    const isFuture = dateStr > todayStr;
                    const isToday = dateStr === todayStr;
                    const status = statusByDate.get(dateStr) ?? FlameStatus.None;
                    const isActive = status !== FlameStatus.None;

                    return (
                        <div
                            key={dateStr}
                            title={
                                isFuture
                                    ? dateStr
                                    : `${dateStr}: ${t(`Streak.Flames.${getStatusKey(status)}`)}`
                            }
                            className={`h-[38px] rounded-[8px] flex flex-col items-center justify-center gap-[1px]
                             transition-colors duration-150 ${isToday
                                    ? "ring-1 ring-accent bg-accent/10"
                                    : isActive
                                        ? "bg-hint/8 hover:bg-hint/15"
                                        : "hover:bg-hint/5"
                                } ${isFuture ? "opacity-25" : ""}`}
                        >
                            {isActive ? (
                                <FlameIcon status={status} className="w-[15px] h-[15px]" />
                            ) : (
                                <span className="w-[4px] h-[4px] rounded-full bg-hint/25 my-[5.5px]" />
                            )}
                            <span
                                className={`text-[10px] leading-none tabular-nums ${isToday ? "font-bold text-text" : isActive ? "text-text/80" : "text-hint/60"
                                    }`}
                            >
                                {dayNum}
                            </span>
                        </div>
                    );
                })}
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