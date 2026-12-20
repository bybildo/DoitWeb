import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    ComposedChart,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";
import { useOverviewStatisticsAsync, useActivityStatisticsAsync } from "@hooks/UserQueryHools";
import {
    StatisticsPeriodType,
    type StatisticsActivityResponse,
    type StatisticsOverviewResponse,
} from "@api/dtos";

const PERIOD_OPTIONS: { value: StatisticsPeriodType; labelKey: string }[] = [
    { value: StatisticsPeriodType.Week, labelKey: "Statistics.Period.Week" },
    { value: StatisticsPeriodType.Month, labelKey: "Statistics.Period.Month" },
    { value: StatisticsPeriodType.AllTime, labelKey: "Statistics.Period.AllTime" },
];

const WEEKDAY_KEYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function formatAxisDate(dateStr: string, isMonthly: boolean, lang: string): string {
    const date = new Date(`${dateStr}T00:00:00`);
    if (isMonthly) {
        return new Intl.DateTimeFormat(lang, { month: "short", year: "2-digit" }).format(date);
    }
    return new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" }).format(date);
}

type Props = {
    calendarSlot?: React.ReactNode;
};

export default function UserStatisticsSection({ calendarSlot }: Props) {
    const { t, i18n } = useTranslation();
    const [period, setPeriod] = useState<StatisticsPeriodType>(StatisticsPeriodType.Week);

    const { data: overview, isPending: isOverviewPending } = useOverviewStatisticsAsync(true);
    const { data: activity, isPending: isActivityPending } = useActivityStatisticsAsync(period, true);

    if (isOverviewPending) {
        return <StatisticsSkeleton calendarSlot={calendarSlot} />;
    }

    if (!overview) return null;

    const hasAnyActivity =
        overview.interactedCardsCount > 0 ||
        overview.totalEnergySpent > 0 ||
        overview.activeDaysCount > 0;

    return (
        <div className="flex flex-col gap-lessonG-large">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-lessonG-medium items-stretch">
                <div className="flex flex-col justify-between gap-lessonG-medium">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-[12px]">
                        <KpiCard
                            label={t("Statistics.Kpi.CardsInteracted")}
                            value={overview.interactedCardsCount}
                            subValue={
                                overview.learnedCardsCount > 0
                                    ? `${overview.learnedCardsCount} ${t("Statistics.Kpi.LearnedSuffix")}`
                                    : undefined
                            }
                        />
                        <KpiCard
                            label={t("Statistics.Kpi.TotalEnergy")}
                            value={overview.totalEnergySpent}
                            subValue={
                                overview.totalFsrsSessionsCount > 0
                                    ? `${overview.totalFsrsSessionsCount} ${t("Statistics.Kpi.SessionsSuffix")}`
                                    : undefined
                            }
                        />
                        <KpiCard
                            label={t("Statistics.Kpi.ActiveDays")}
                            value={overview.activeDaysCount}
                            subValue={
                                overview.longestStreak > 1
                                    ? `${t("Statistics.Kpi.MaxStreak")}: ${overview.longestStreak}`
                                    : undefined
                            }
                        />
                        <KpiCard
                            label={t("Statistics.Kpi.Lessons")}
                            value={overview.viewedLessonsCount}
                            subValue={
                                overview.createdLessonsCount > 0
                                    ? `${overview.createdLessonsCount} ${t("Statistics.Kpi.CreatedSuffix")}`
                                    : undefined
                            }
                        />
                    </div>

                    <OverviewSummaryRow overview={overview} />
                </div>

                {calendarSlot && (
                    <div className="flex justify-center lg:justify-end">
                        {calendarSlot}
                    </div>
                )}
            </div>

            {!hasAnyActivity ? (
                <div className="bg-primary rounded-lesson-large shadow-default p-lessonCS-large text-center">
                    <p className="text-lesson-default text-hint">{t("Statistics.EmptyState")}</p>
                </div>
            ) : (
                <>
                    <div className="flex flex-col gap-lessonG-medium">
                        <div className="flex flex-wrap items-center justify-between gap-[12px]">
                            <h2 className="text-lesson-header font-bold text-text">
                                {t("Statistics.Sections.Activity")}
                            </h2>
                            <PeriodSwitcher value={period} onChange={setPeriod} />
                        </div>

                        <ActivityChartsGrid
                            activity={activity}
                            isLoading={isActivityPending}
                            lang={i18n.language}
                        />
                    </div>

                    <HabitsAndTopLessonsRow overview={overview} lang={i18n.language} />
                </>
            )}
        </div>
    );
}

/* ============================================================================
 * 1. KPI ТА ЗВЕДЕНИЙ РЯД OVERVIEW
 * ==========================================================================*/

function KpiCard({
    label,
    value,
    subValue,
}: {
    label: string;
    value: string | number;
    subValue?: string;
}) {
    return (
        <div className="bg-primary rounded-lesson-large shadow-default p-[16px] flex flex-col justify-between gap-[6px]">
            <span className="text-[12px] font-medium text-hint leading-snug">{label}</span>
            <div className="flex flex-col gap-[2px]">
                <span className="text-[24px] font-bold text-text tabular-nums leading-tight">
                    {value}
                </span>
                {subValue && (
                    <span className="text-[11px] font-medium text-accent truncate">{subValue}</span>
                )}
            </div>
        </div>
    );
}

function OverviewSummaryRow({ overview }: { overview: StatisticsOverviewResponse }) {
    const { t } = useTranslation();
    const { cardsProgress, futureDue, flameTotals, retentionRate } = overview;

    const totalCards =
        cardsProgress.newCount + cardsProgress.learningCount + cardsProgress.learnedCount;

    const pieData = [
        {
            name: t("Statistics.Cards.Learned"),
            value: cardsProgress.learnedCount,
            color: "#22c55e",
        },
        {
            name: t("Statistics.Cards.Learning"),
            value: cardsProgress.learningCount,
            color: "#f59e0b",
        },
        {
            name: t("Statistics.Cards.New"),
            value: cardsProgress.newCount,
            color: "#94a3b8",
        },
    ].filter((d) => d.value > 0);

    const flameBadges = [
        { key: "MaxFlame", count: flameTotals.maxFlameCount, color: "text-rose-500 bg-rose-500/10" },
        { key: "Flame", count: flameTotals.flameCount, color: "text-orange-500 bg-orange-500/10" },
        { key: "Spark", count: flameTotals.sparkCount, color: "text-amber-500 bg-amber-500/10" },
        { key: "Frozen", count: flameTotals.frozenCount, color: "text-sky-500 bg-sky-500/10" },
    ].filter((f) => f.count > 0);

    const showForecast = futureDue.nextMonthCount > 0;
    const showFlames = flameBadges.length > 0;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[12px] flex-1">
            {totalCards > 0 && (
                <div className="bg-primary rounded-lesson-large shadow-default p-[16px] flex items-center gap-[16px]">
                    <div className="w-[104px] h-[104px] shrink-0 relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    innerRadius={32}
                                    outerRadius={46}
                                    rootTabIndex={-1}
                                    paddingAngle={pieData.length > 1 ? 3 : 0}
                                    stroke="none"
                                >
                                    {pieData.map((entry) => (
                                        <Cell key={entry.name} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip wrapperStyle={{ zIndex: 20, pointerEvents: "none" }} content={<SimplePieTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-[14px] font-bold text-text tabular-nums leading-none">
                                {totalCards}
                            </span>
                            <span className="text-[10px] text-hint mt-[2px]">
                                {t("Statistics.Cards.TotalShort")}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-[6px] flex-1 min-w-0">
                        <span className="text-[13px] font-semibold text-text">
                            {t("Statistics.Cards.Title")}
                        </span>
                        {pieData.map((item) => (
                            <div
                                key={item.name}
                                className="flex items-center justify-between text-[12px]"
                            >
                                <div className="flex items-center gap-[6px] truncate">
                                    <span
                                        className="w-[8px] h-[8px] rounded-full shrink-0"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <span className="text-hint truncate">{item.name}</span>
                                </div>
                                <span className="font-semibold text-text tabular-nums">
                                    {item.value}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="bg-primary rounded-lesson-large shadow-default p-[16px] flex flex-col justify-between gap-[12px]">
                {showForecast && (
                    <div className="flex flex-col gap-[6px]">
                        <div className="flex items-center justify-between">
                            <span className="text-[13px] font-semibold text-text">
                                {t("Statistics.Forecast.Title")}
                            </span>
                            {retentionRate > 0 && (
                                <span className="text-[11px] font-semibold px-[8px] py-[2px] rounded-full bg-emerald-500/12 text-emerald-600 tabular-nums">
                                    {t("Statistics.Retention.Badge")}: {retentionRate}%
                                </span>
                            )}
                        </div>
                        <div className="grid grid-cols-3 gap-[8px]">
                            <ForecastPill
                                label={t("Statistics.Forecast.Tomorrow")}
                                count={futureDue.tomorrowCount}
                            />
                            <ForecastPill
                                label={t("Statistics.Forecast.Week")}
                                count={futureDue.nextWeekCount}
                            />
                            <ForecastPill
                                label={t("Statistics.Forecast.Month")}
                                count={futureDue.nextMonthCount}
                            />
                        </div>
                    </div>
                )}

                {showFlames && (
                    <div className="flex items-center justify-between gap-[8px] pt-[6px] border-t border-hint/10">
                        <span className="text-[12px] text-hint">
                            {t("Statistics.Flames.TotalLabel")}
                        </span>
                        <div className="flex flex-wrap items-center gap-[6px]">
                            {flameBadges.map((f) => (
                                <span
                                    key={f.key}
                                    className={`text-[11px] font-semibold px-[8px] py-[2px] rounded-full tabular-nums ${f.color}`}
                                >
                                    {t(`Streak.Flames.${f.key}`)}: {f.count}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function ForecastPill({ label, count }: { label: string; count: number }) {
    return (
        <div className="rounded-lesson-medium bg-hint/8 px-[10px] py-[8px] flex flex-col items-center">
            <span className="text-[16px] font-bold text-text tabular-nums leading-tight">
                {count}
            </span>
            <span className="text-[11px] text-hint mt-[2px]">{label}</span>
        </div>
    );
}

/* ============================================================================
 * 2. ЧАСОВІ ГРАФІКИ (ACTIVITY)
 * ==========================================================================*/

function PeriodSwitcher({
    value,
    onChange,
}: {
    value: StatisticsPeriodType;
    onChange: (val: StatisticsPeriodType) => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center gap-[3px] rounded-lesson-medium bg-hint/10 p-[3px]">
            {PERIOD_OPTIONS.map((opt) => {
                const active = value === opt.value;
                return (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChange(opt.value)}
                        className={`select-none rounded-lesson-small px-lessonSS-medium py-[6px]
                        text-lesson-small font-semibold transition-colors cursor-pointer
                        ${active ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                    >
                        {t(opt.labelKey)}
                    </button>
                );
            })}
        </div>
    );
}

function ActivityChartsGrid({
    activity,
    isLoading,
    lang,
}: {
    activity: StatisticsActivityResponse | undefined;
    isLoading: boolean;
    lang: string;
}) {
    const { t } = useTranslation();

    const formatDuration = (seconds: number): string => {
        if (seconds <= 0) return `0${t("Statistics.Duration.SecondsShort")}`;
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        const hUnit = t("Statistics.Duration.HoursShort");
        const mUnit = t("Statistics.Duration.MinutesShort");
        const sUnit = t("Statistics.Duration.SecondsShort");

        if (h > 0) return `${h}${hUnit} ${m}${mUnit}`;
        if (m > 0) return s > 0 ? `${m}${mUnit} ${s}${sUnit}` : `${m}${mUnit}`;
        return `${s}${sUnit}`;
    };

    const formattedCards = useMemo(
        () =>
            (activity?.cardsHistory ?? []).map((item) => ({
                ...item,
                label: formatAxisDate(item.date, activity?.isMonthlyGrouped ?? false, lang),
                total: item.newCardsCount + item.reviewedCardsCount,
            })),
        [activity, lang]
    );

    const formattedEnergy = useMemo(
        () =>
            (activity?.energyHistory ?? []).map((item) => ({
                ...item,
                label: formatAxisDate(item.date, activity?.isMonthlyGrouped ?? false, lang),
            })),
        [activity, lang]
    );

    const formattedRetention = useMemo(
        () =>
            (activity?.retentionHistory ?? []).map((item) => ({
                ...item,
                label: formatAxisDate(item.date, activity?.isMonthlyGrouped ?? false, lang),
                rateOrNull: item.totalAnswersCount > 0 ? item.retentionRate : null,
            })),
        [activity, lang]
    );

    const formattedStudyTime = useMemo(
        () =>
            (activity?.studyTimeHistory ?? []).map((item) => ({
                ...item,
                label: formatAxisDate(item.date, activity?.isMonthlyGrouped ?? false, lang),
                minutes: Number((item.studyTimeSeconds / 60).toFixed(1)),
            })),
        [activity, lang]
    );

    const hasRetentionData = formattedRetention.some((x) => x.totalAnswersCount > 0);
    const hasStudyTimeData = formattedStudyTime.some((x) => x.studyTimeSeconds > 0);

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-lessonG-medium">
                <div className="h-[260px] bg-primary rounded-lesson-large animate-pulse" />
                <div className="h-[260px] bg-primary rounded-lesson-large animate-pulse" />
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-lessonG-medium">
            <ChartCard
                title={t("Statistics.Charts.CardsTitle")}
                subtitle={t("Statistics.Charts.CardsSubtitle")}
            >
                <ResponsiveContainer width="100%" height={210}>
                    <BarChart
                        data={formattedCards}
                        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(148,163,184,0.15)"
                            vertical={false}
                        />
                        <XAxis
                            dataKey="label"
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            axisLine={false}
                            tickLine={false}
                            allowDecimals={false}
                        />
                        <Tooltip
                            cursor={{ fill: "rgba(148,163,184,0.08)" }}
                            content={({ active, payload }) => {
                                if (!active || !payload?.length) return null;
                                const d = payload[0].payload;
                                return (
                                    <TooltipBox title={d.date}>
                                        <TooltipRow
                                            color="#6366f1"
                                            label={t("Statistics.Charts.NewCards")}
                                            value={d.newCardsCount}
                                        />
                                        <TooltipRow
                                            color="#38bdf8"
                                            label={t("Statistics.Charts.ReviewedCards")}
                                            value={d.reviewedCardsCount}
                                        />
                                    </TooltipBox>
                                );
                            }}
                        />
                        <Bar
                            dataKey="newCardsCount"
                            stackId="cards"
                            fill="#6366f1"
                            radius={[0, 0, 4, 4]}
                        />
                        <Bar
                            dataKey="reviewedCardsCount"
                            stackId="cards"
                            fill="#38bdf8"
                            radius={[4, 4, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            <ChartCard
                title={t("Statistics.Charts.EnergyTitle")}
                subtitle={t("Statistics.Charts.EnergySubtitle")}
            >
                <ResponsiveContainer width="100%" height={210}>
                    <ComposedChart
                        data={formattedEnergy}
                        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(148,163,184,0.15)"
                            vertical={false}
                        />
                        <XAxis
                            dataKey="label"
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip
                            cursor={{ fill: "rgba(148,163,184,0.08)" }}
                            content={({ active, payload }) => {
                                if (!active || !payload?.length) return null;
                                const d = payload[0].payload;
                                return (
                                    <TooltipBox title={d.date}>
                                        <TooltipRow
                                            color="#f97316"
                                            label={t("Statistics.Charts.EnergySpent")}
                                            value={d.energySpent}
                                        />
                                        <TooltipRow
                                            color="#94a3b8"
                                            label={t("Statistics.Charts.EnergyGoal")}
                                            value={d.dailyEnergyGoal}
                                        />
                                    </TooltipBox>
                                );
                            }}
                        />
                        <Bar dataKey="energySpent" fill="#f97316" radius={[4, 4, 0, 0]} />
                        <Line
                            type="stepAfter"
                            dataKey="dailyEnergyGoal"
                            stroke="#94a3b8"
                            strokeWidth={2}
                            strokeDasharray="4 4"
                            dot={false}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </ChartCard>

            {hasRetentionData && (
                <ChartCard
                    title={t("Statistics.Charts.RetentionTitle")}
                    subtitle={t("Statistics.Charts.RetentionSubtitle")}
                >
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart
                            data={formattedRetention}
                            margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="rgba(148,163,184,0.15)"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="label"
                                tick={{ fontSize: 11, fill: "#94a3b8" }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                domain={[0, 100]}
                                tick={{ fontSize: 11, fill: "#94a3b8" }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null;
                                    const d = payload[0].payload;
                                    if (d.totalAnswersCount === 0) return null;
                                    return (
                                        <TooltipBox title={d.date}>
                                            <TooltipRow
                                                color="#10b981"
                                                label={t("Statistics.Charts.RetentionRate")}
                                                value={`${d.retentionRate}%`}
                                            />
                                            <TooltipRow
                                                color="#94a3b8"
                                                label={t("Statistics.Charts.AnswersCount")}
                                                value={d.totalAnswersCount}
                                            />
                                        </TooltipBox>
                                    );
                                }}
                            />
                            <Line
                                type="monotone"
                                dataKey="rateOrNull"
                                stroke="#10b981"
                                strokeWidth={2.5}
                                connectNulls
                                dot={{ r: 3.5, fill: "#10b981" }}
                                activeDot={{ r: 5 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartCard>
            )}

            {hasStudyTimeData && (
                <ChartCard
                    title={t("Statistics.Charts.StudyTimeTitle")}
                    subtitle={t("Statistics.Charts.StudyTimeSubtitle")}
                >
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart
                            data={formattedStudyTime}
                            margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="rgba(148,163,184,0.15)"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="label"
                                tick={{ fontSize: 11, fill: "#94a3b8" }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                tick={{ fontSize: 11, fill: "#94a3b8" }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                cursor={{ fill: "rgba(148,163,184,0.08)" }}
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null;
                                    const d = payload[0].payload;
                                    return (
                                        <TooltipBox title={d.date}>
                                            <TooltipRow
                                                color="#8b5cf6"
                                                label={t("Statistics.Charts.StudyTime")}
                                                value={formatDuration(d.studyTimeSeconds)}
                                            />
                                        </TooltipBox>
                                    );
                                }}
                            />
                            <Bar dataKey="minutes" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>
            )}
        </div>
    );
}

/* ============================================================================
 * 3. ЗВИЧКИ (ДНІ ТИЖНЯ, ГОДИНИ, РЕКОРДНИЙ ДЕНЬ) ТА ТОП-5 УРОКІВ
 * ==========================================================================*/

function HabitsAndTopLessonsRow({
    overview,
    lang,
}: {
    overview: StatisticsOverviewResponse;
    lang: string;
}) {
    const { t } = useTranslation();

    const formatDuration = (seconds: number): string => {
        if (seconds <= 0) return `0${t("Statistics.Duration.SecondsShort")}`;
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        const hUnit = t("Statistics.Duration.HoursShort");
        const mUnit = t("Statistics.Duration.MinutesShort");
        const sUnit = t("Statistics.Duration.SecondsShort");

        if (h > 0) return `${h}${hUnit} ${m}${mUnit}`;
        if (m > 0) return s > 0 ? `${m}${mUnit} ${s}${sUnit}` : `${m}${mUnit}`;
        return `${s}${sUnit}`;
    };

    const weekdayData = useMemo(
        () =>
            overview.weekdayActivity.map((w) => ({
                ...w,
                name: t(`Streak.WeekDays.${WEEKDAY_KEYS[w.dayOfWeek]}`),
            })),
        [overview.weekdayActivity, t]
    );

    const totalHourlyAnswers = useMemo(
        () => overview.hourlyActivity.reduce((acc, h) => acc + h.cardsCount, 0),
        [overview.hourlyActivity]
    );

    const peakHour = useMemo(() => {
        if (totalHourlyAnswers === 0) return null;
        return overview.hourlyActivity.reduce((best, cur) =>
            cur.cardsCount > best.cardsCount ? cur : best
        );
    }, [overview.hourlyActivity, totalHourlyAnswers]);

    const showWeekdays = overview.activeDaysCount >= 3;
    const showHours = totalHourlyAnswers >= 10;
    const showTopLessons = overview.topLessons.length > 0;
    const showMostActiveDay = overview.mostActiveDay !== null;

    if (!showWeekdays && !showHours && !showTopLessons && !showMostActiveDay) {
        return null;
    }

    return (
        <div className="flex flex-col gap-lessonG-medium">
            {(showWeekdays || showHours) && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-lessonG-medium">
                    {showWeekdays && (
                        <ChartCard
                            title={t("Statistics.Habits.WeekdaysTitle")}
                            subtitle={t("Statistics.Habits.WeekdaysSubtitle")}
                        >
                            <ResponsiveContainer width="100%" height={180}>
                                <BarChart
                                    data={weekdayData}
                                    margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                                >
                                    <XAxis
                                        dataKey="name"
                                        tick={{ fontSize: 12, fill: "#94a3b8" }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 11, fill: "#94a3b8" }}
                                        axisLine={false}
                                        tickLine={false}
                                        allowDecimals={false}
                                    />
                                    <Tooltip
                                        cursor={{ fill: "rgba(148,163,184,0.08)" }}
                                        content={({ active, payload }) => {
                                            if (!active || !payload?.length) return null;
                                            const d = payload[0].payload;
                                            return (
                                                <TooltipBox title={d.name}>
                                                    <TooltipRow
                                                        color="#3b82f6"
                                                        label={t("Statistics.Habits.Cards")}
                                                        value={d.cardsCount}
                                                    />
                                                    <TooltipRow
                                                        color="#f97316"
                                                        label={t("Statistics.Habits.Energy")}
                                                        value={d.energySpent}
                                                    />
                                                </TooltipBox>
                                            );
                                        }}
                                    />
                                    <Bar dataKey="cardsCount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    )}

                    {showHours && (
                        <ChartCard
                            title={t("Statistics.Habits.HoursTitle")}
                            subtitle={
                                peakHour
                                    ? `${t("Statistics.Habits.PeakHour")}: ${String(
                                          peakHour.hour
                                      ).padStart(2, "0")}:00`
                                    : undefined
                            }
                        >
                            <ResponsiveContainer width="100%" height={180}>
                                <BarChart
                                    data={overview.hourlyActivity}
                                    margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                                >
                                    <XAxis
                                        dataKey="hour"
                                        interval={2}
                                        tickFormatter={(h) =>
                                            `${h}${t("Statistics.Duration.HoursShort")}`
                                        }
                                        tick={{ fontSize: 11, fill: "#94a3b8" }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 11, fill: "#94a3b8" }}
                                        axisLine={false}
                                        tickLine={false}
                                        allowDecimals={false}
                                    />
                                    <Tooltip
                                        cursor={{ fill: "rgba(148,163,184,0.08)" }}
                                        content={({ active, payload }) => {
                                            if (!active || !payload?.length) return null;
                                            const d = payload[0].payload;
                                            return (
                                                <TooltipBox
                                                    title={`${String(d.hour).padStart(
                                                        2,
                                                        "0"
                                                    )}:00 – ${String(d.hour).padStart(2, "0")}:59`}
                                                >
                                                    <TooltipRow
                                                        color="#14b8a6"
                                                        label={t("Statistics.Habits.ReviewsCount")}
                                                        value={d.cardsCount}
                                                    />
                                                </TooltipBox>
                                            );
                                        }}
                                    />
                                    <Bar dataKey="cardsCount" fill="#14b8a6" radius={[3, 3, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    )}
                </div>
            )}

            {(showTopLessons || showMostActiveDay) && (
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-lessonG-medium items-stretch">
                    {showTopLessons && (
                        <div className="bg-primary rounded-lesson-large shadow-default p-[18px] flex flex-col gap-[12px]">
                            <h3 className="text-[15px] font-bold text-text">
                                {t("Statistics.TopLessons.Title")}
                            </h3>
                            <div className="flex flex-col gap-[10px]">
                                {overview.topLessons.map((lesson, idx) => {
                                    const maxEnergy = overview.topLessons[0]?.totalEnergySpent || 1;
                                    const widthPercent = Math.max(
                                        8,
                                        Math.round((lesson.totalEnergySpent / maxEnergy) * 100)
                                    );

                                    return (
                                        <div
                                            key={lesson.lessonPublicId}
                                            className="flex flex-col gap-[4px]"
                                        >
                                            <div className="flex items-center justify-between gap-[12px] text-[13px]">
                                                <div className="flex items-center gap-[8px] min-w-0">
                                                    <span className="text-[11px] font-bold text-hint w-[16px]">
                                                        #{idx + 1}
                                                    </span>
                                                    <span className="font-semibold text-text truncate">
                                                        {lesson.title}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-[10px] shrink-0 text-[12px]">
                                                    {lesson.totalSessionsCount > 0 && (
                                                        <span className="text-hint">
                                                            {lesson.totalSessionsCount}{" "}
                                                            {t("Statistics.TopLessons.Sessions")}
                                                        </span>
                                                    )}
                                                    <span className="font-bold text-accent tabular-nums">
                                                        {lesson.totalEnergySpent} ⚡
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="w-full h-[6px] rounded-full bg-hint/10 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-accent transition-all duration-300"
                                                    style={{ width: `${widthPercent}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {showMostActiveDay && overview.mostActiveDay && (
                        <div className="bg-primary rounded-lesson-large shadow-default p-[18px] flex flex-col justify-between gap-[12px]">
                            <div className="flex flex-col gap-[4px]">
                                <span className="text-[11px] font-semibold uppercase tracking-wide text-accent">
                                    {t("Statistics.BestDay.Badge")}
                                </span>
                                <h3 className="text-[16px] font-bold text-text">
                                    {t("Statistics.BestDay.Title")}
                                </h3>
                                <p className="text-[13px] text-hint capitalize">
                                    {new Intl.DateTimeFormat(lang, {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    }).format(new Date(`${overview.mostActiveDay.date}T00:00:00`))}
                                </p>
                            </div>

                            <div className="grid grid-cols-3 gap-[8px] pt-[8px] border-t border-hint/10">
                                <div className="flex flex-col">
                                    <span className="text-[18px] font-bold text-text tabular-nums">
                                        {overview.mostActiveDay.cardsCount}
                                    </span>
                                    <span className="text-[11px] text-hint">
                                        {t("Statistics.BestDay.Cards")}
                                    </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[18px] font-bold text-text tabular-nums">
                                        {overview.mostActiveDay.energySpent}
                                    </span>
                                    <span className="text-[11px] text-hint">
                                        {t("Statistics.BestDay.Energy")}
                                    </span>
                                </div>
                                {overview.mostActiveDay.studyTimeSeconds > 0 && (
                                    <div className="flex flex-col">
                                        <span className="text-[18px] font-bold text-text tabular-nums">
                                            {formatDuration(overview.mostActiveDay.studyTimeSeconds)}
                                        </span>
                                        <span className="text-[11px] text-hint">
                                            {t("Statistics.BestDay.Time")}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/* ============================================================================
 * ДОПОМІЖНІ ОБГОРТКИ ДЛЯ ГРАФІКІВ ТА ТУЛТІПІВ
 * ==========================================================================*/

function ChartCard({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-primary rounded-lesson-large shadow-default p-[18px] flex flex-col gap-[12px]">
            <div className="flex flex-col gap-[2px]">
                <h3 className="text-[15px] font-bold text-text">{title}</h3>
                {subtitle && <p className="text-[12px] text-hint">{subtitle}</p>}
            </div>
            {children}
        </div>
    );
}

function TooltipBox({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="bg-primary border border-hint/20 rounded-lesson-medium shadow-default px-[12px] py-[8px] text-[12px] flex flex-col gap-[4px]">
            <p className="font-semibold text-text mb-[2px]">{title}</p>
            {children}
        </div>
    );
}

function TooltipRow({
    color,
    label,
    value,
}: {
    color: string;
    label: string;
    value: string | number;
}) {
    return (
        <div className="flex items-center justify-between gap-[14px]">
            <div className="flex items-center gap-[6px]">
                <span className="w-[8px] h-[8px] rounded-full" style={{ backgroundColor: color }} />
                <span className="text-hint">{label}:</span>
            </div>
            <span className="font-bold text-text tabular-nums">{value}</span>
        </div>
    );
}

function SimplePieTooltip({ active, payload }: any) {
    if (!active || !payload?.length) return null;
    const item = payload[0];
    return (
        <div className="bg-primary border border-hint/20 rounded-lesson-small shadow-default px-[10px] py-[6px] text-[12px] flex items-center gap-[8px]">
            <span
                className="w-[8px] h-[8px] rounded-full"
                style={{ backgroundColor: item.payload.color }}
            />
            <span className="text-hint">{item.name}:</span>
            <span className="font-bold text-text tabular-nums">{item.value}</span>
        </div>
    );
}

function StatisticsSkeleton({ calendarSlot }: { calendarSlot?: React.ReactNode }) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-lessonG-medium">
            <div className="flex flex-col gap-lessonG-medium">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-[12px]">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-[88px] rounded-lesson-large bg-primary animate-pulse" />
                    ))}
                </div>
                <div className="h-[200px] rounded-lesson-large bg-primary animate-pulse" />
            </div>
            {calendarSlot}
        </div>
    );
}