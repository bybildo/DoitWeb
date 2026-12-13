import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Spinner from "@components/ui/Spinner";
import { useDeadlineUpdate } from "@hooks/LessonsQueryHooks";
import BoltIcon from "./icons/bolt";
import CheckIcon from "./icons/check";

type SaveStatus = "idle" | "saving" | "saved" | "error";

type Props = {
    lessonId: string;
    currentDeadline?: string | null;
    isEnergyIgnore?: boolean | null;
    onClose: () => void;
};

const QUICK_PRESETS = [
    { days: 3, labelKey: "Lesson.LessonSettings.Deadline.Presets.Days3" },
    { days: 7, labelKey: "Lesson.LessonSettings.Deadline.Presets.Days7" },
    { days: 14, labelKey: "Lesson.LessonSettings.Deadline.Presets.Days14" },
    { days: 30, labelKey: "Lesson.LessonSettings.Deadline.Presets.Days30" },
];

function formatDateOnly(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function addDays(base: Date, days: number): Date {
    const copy = new Date(base);
    copy.setDate(copy.getDate() + days);
    return copy;
}

export default function LessonStudySettings({
    lessonId,
    currentDeadline = null,
    isEnergyIgnore = false,
    onClose,
}: Props) {
    const { t, i18n } = useTranslation();
    const containerRef = useRef<HTMLDivElement>(null);

    const [selectedDeadline, setSelectedDeadline] = useState<string | null>(currentDeadline ?? null);
    const [ignoreEnergy, setIgnoreEnergy] = useState<boolean>(Boolean(isEnergyIgnore));
    const [status, setStatus] = useState<SaveStatus>("idle");

    const today = useMemo(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        return now;
    }, []);

    const tomorrow = useMemo(() => addDays(today, 1), [today]);

    const [viewDate, setViewDate] = useState<Date>(() => {
        if (currentDeadline) {
            const parsed = new Date(currentDeadline);
            if (!isNaN(parsed.getTime())) return new Date(parsed.getFullYear(), parsed.getMonth(), 1);
        }
        return new Date(tomorrow.getFullYear(), tomorrow.getMonth(), 1);
    });

    const { mutateAsync: updateSettings } = useDeadlineUpdate(lessonId);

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

    const saveSettings = async (nextDeadline: string | null, nextIgnoreEnergy: boolean) => {
        if (status === "saving") return;

        const prevDeadline = selectedDeadline;
        const prevIgnoreEnergy = ignoreEnergy;

        setSelectedDeadline(nextDeadline);
        setIgnoreEnergy(nextIgnoreEnergy);
        setStatus("saving");

        try {
            const request = {
                lessonId,
                deadline: nextDeadline,
                isEnergyIgnore: nextIgnoreEnergy,
            };
            await updateSettings(request);
            setStatus("saved");
            setTimeout(() => setStatus((s) => (s === "saved" ? "idle" : s)), 1800);
        } catch {
            setSelectedDeadline(prevDeadline);
            setIgnoreEnergy(prevIgnoreEnergy);
            setStatus("error");
            setTimeout(() => setStatus((s) => (s === "error" ? "idle" : s)), 2500);
        }
    };

    const handleSaveDeadline = (newDeadline: string | null) => {
        if (newDeadline === selectedDeadline) return;
        saveSettings(newDeadline, ignoreEnergy);
    };

    const handleToggleIgnoreEnergy = () => {
        saveSettings(selectedDeadline, !ignoreEnergy);
    };

    const handlePresetClick = (days: number) => {
        const target = addDays(today, days);
        setViewDate(new Date(target.getFullYear(), target.getMonth(), 1));
        handleSaveDeadline(formatDateOnly(target));
    };

    const calendarDays = useMemo(() => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

        const cells: Array<{ date: Date | null; iso: string | null; isDisabled: boolean }> = [];

        for (let i = 0; i < startOffset; i++) {
            cells.push({ date: null, iso: null, isDisabled: true });
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const d = new Date(year, month, day);
            const iso = formatDateOnly(d);
            const isDisabled = d <= today;
            cells.push({ date: d, iso, isDisabled });
        }

        return cells;
    }, [viewDate, today]);

    const monthTitle = useMemo(() => {
        return new Intl.DateTimeFormat(i18n.language || "uk-UA", {
            month: "long",
            year: "numeric",
        }).format(viewDate);
    }, [viewDate, i18n.language]);

    const weekDays = useMemo(() => {
        const baseMonday = new Date(2024, 0, 1);
        const formatter = new Intl.DateTimeFormat(i18n.language || "uk-UA", { weekday: "short" });
        return Array.from({ length: 7 }, (_, i) => formatter.format(addDays(baseMonday, i)));
    }, [i18n.language]);

    const canGoPrevMonth =
        viewDate.getFullYear() > today.getFullYear() ||
        (viewDate.getFullYear() === today.getFullYear() && viewDate.getMonth() > today.getMonth());

    const daysLeft = useMemo(() => {
        if (!selectedDeadline) return null;
        const target = new Date(selectedDeadline);
        target.setHours(0, 0, 0, 0);
        const diff = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff : null;
    }, [selectedDeadline, today]);

    return (
        <div
            ref={containerRef}
            className="absolute right-0 top-[calc(100%+0.8cqw)] z-50 w-[34cqw]
            bg-white rounded-large shadow-default border border-hint/10 p-lessonCS-medium
            flex flex-col gap-lessonG-regular"
        >
            {/* Шапка зі статусом збереження */}
            <div className="flex items-center justify-between gap-lessonG-regular">
                <p className="select-none font-semibold text-lesson-default text-text">
                    {t("Lesson.LessonSettings.Title")}
                </p>

                <div className="flex items-center gap-[0.5cqw] h-[1.6cqw]">
                    {status === "saving" && (
                        <>
                            <Spinner className="w-[1.2cqw] h-[1.2cqw] text-accent" />
                            <p className="select-none text-lesson-small text-hint">
                                {t("Lesson.LessonSettings.Saving")}
                            </p>
                        </>
                    )}
                    {status === "saved" && (
                        <>
                            <CheckIcon className="w-[1.2cqw] h-[1.2cqw] text-accent" />
                            <p className="select-none text-lesson-small text-accent">
                                {t("Lesson.LessonSettings.Saved")}
                            </p>
                        </>
                    )}
                    {status === "error" && (
                        <p className="select-none text-lesson-small text-error">
                            {t("Lesson.LessonSettings.Error")}
                        </p>
                    )}
                </div>
            </div>

            {/* 1. Вчити без пауз */}
            <div
                onClick={handleToggleIgnoreEnergy}
                className={`flex items-center justify-between gap-[1cqw] p-lessonCS-small rounded-lesson-medium
                border border-hint/15 hover:border-accent/30 hover:bg-accent/[0.02] transition-colors select-none
                ${status === "saving" ? "opacity-60 pointer-events-none" : "cursor-pointer"}`}
            >
                <div className="flex items-center gap-[0.9cqw]">
                    <div
                        className={`flex items-center justify-center w-[2.6cqw] h-[2.6cqw] rounded-[0.7cqw] shrink-0 transition-colors
                        ${ignoreEnergy ? "bg-accent text-white" : "bg-hint/10 text-hint"}`}
                    >
                        <BoltIcon className="w-[1.4cqw] h-[1.4cqw]" />
                    </div>
                    <div className="flex flex-col">
                        <p className="font-semibold text-lesson-default text-text leading-tight">
                            {t("Lesson.LessonSettings.IgnoreEnergy.Title")}
                        </p>
                        <p className="text-lesson-small text-hint leading-tight mt-[0.25cqw]">
                            {t("Lesson.LessonSettings.IgnoreEnergy.Description")}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    role="switch"
                    aria-checked={ignoreEnergy}
                    disabled={status === "saving"}
                    className={`relative inline-flex h-[1.8cqw] w-[3.2cqw] shrink-0 items-center rounded-full
                    transition-colors duration-200 cursor-pointer
                    ${ignoreEnergy ? "bg-accent" : "bg-hint/25"}`}
                >
                    <span
                        className={`inline-block h-[1.3cqw] w-[1.3cqw] rounded-full bg-white shadow-sm
                        transition-transform duration-200
                        ${ignoreEnergy ? "translate-x-[1.6cqw]" : "translate-x-[0.25cqw]"}`}
                    />
                </button>
            </div>

            {/* 2. Цільова дата (Дедлайн) */}
            <div className="flex flex-col gap-[0.8cqw] p-lessonCS-small rounded-lesson-medium border border-hint/15 bg-primary/40">
                <div className="flex items-start justify-between gap-[0.6cqw]">
                    <div className="flex flex-col">
                        <p className="select-none font-semibold text-lesson-default text-text leading-tight">
                            {t("Lesson.LessonSettings.Deadline.Title")}
                        </p>
                        <p className="select-none text-lesson-small text-hint leading-tight mt-[0.25cqw]">
                            {t("Lesson.LessonSettings.Deadline.Description")}
                        </p>
                        {selectedDeadline && (
                            <p className="select-none text-lesson-small font-medium text-accent mt-[0.35cqw]">
                                {`${selectedDeadline}${daysLeft ? ` (${t("Lesson.LessonSettings.Deadline.DaysLeft", { count: daysLeft })})` : ""}`}
                            </p>
                        )}
                    </div>

                    {selectedDeadline && (
                        <button
                            type="button"
                            disabled={status === "saving"}
                            onClick={() => handleSaveDeadline(null)}
                            className="shrink-0 text-lesson-small font-semibold text-hint hover:text-error
                            px-[0.7cqw] py-[0.3cqw] rounded-lesson-small hover:bg-error/10
                            transition-colors cursor-pointer select-none disabled:opacity-50"
                        >
                            {t("Lesson.LessonSettings.Deadline.Clear")}
                        </button>
                    )}
                </div>

                {/* Швидкі пресети */}
                <div className="grid grid-cols-4 gap-[0.5cqw]">
                    {QUICK_PRESETS.map(({ days, labelKey }) => {
                        const presetIso = formatDateOnly(addDays(today, days));
                        const isActive = selectedDeadline === presetIso;
                        return (
                            <button
                                key={days}
                                type="button"
                                disabled={status === "saving"}
                                onClick={() => handlePresetClick(days)}
                                className={`py-[0.45cqw] px-[0.4cqw] rounded-lesson-small text-lesson-small font-semibold
                                border transition-all cursor-pointer select-none disabled:opacity-50
                                ${isActive
                                        ? "border-accent bg-accent text-white shadow-[0_0.15cqw_0.5cqw_rgba(43,61,255,0.2)]"
                                        : "border-hint/20 bg-white text-text hover:border-accent/40 hover:text-accent"}`}
                            >
                                {t(labelKey)}
                            </button>
                        );
                    })}
                </div>

                {/* Міні-календар */}
                <div className="bg-white rounded-lesson-medium border border-hint/12 p-[0.8cqw] flex flex-col gap-[0.6cqw]">
                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            disabled={!canGoPrevMonth}
                            onClick={() =>
                                setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
                            }
                            className="w-[2cqw] h-[2cqw] flex items-center justify-center rounded-lesson-small
                            text-text hover:bg-hint/10 disabled:opacity-25 disabled:pointer-events-none cursor-pointer select-none"
                        >
                            ‹
                        </button>

                        <p className="text-lesson-small font-semibold text-text capitalize select-none">
                            {monthTitle}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
                            }
                            className="w-[2cqw] h-[2cqw] flex items-center justify-center rounded-lesson-small
                            text-text hover:bg-hint/10 cursor-pointer select-none"
                        >
                            ›
                        </button>
                    </div>

                    <div className="grid grid-cols-7 text-center">
                        {weekDays.map((dayName, idx) => (
                            <span key={idx} className="text-[0.85cqw] font-medium text-hint uppercase select-none">
                                {dayName}
                            </span>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-[0.25cqw]">
                        {calendarDays.map((cell, idx) => {
                            if (!cell.date || !cell.iso) {
                                return <div key={idx} className="aspect-square" />;
                            }

                            const isSelected = selectedDeadline === cell.iso;
                            const isToday = formatDateOnly(cell.date) === formatDateOnly(today);

                            return (
                                <button
                                    key={cell.iso}
                                    type="button"
                                    disabled={cell.isDisabled || status === "saving"}
                                    onClick={() => handleSaveDeadline(cell.iso!)}
                                    className={`aspect-square rounded-lesson-small text-lesson-small font-medium
                                    flex items-center justify-center transition-all select-none
                                    ${isSelected
                                            ? "bg-accent text-white font-semibold shadow-sm cursor-pointer"
                                            : cell.isDisabled
                                                ? "text-hint/30 cursor-not-allowed"
                                                : "text-text hover:bg-accent/10 hover:text-accent cursor-pointer"}
                                    ${isToday && !isSelected ? "ring-1 ring-hint/30" : ""}`}
                                >
                                    {cell.date.getDate()}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}