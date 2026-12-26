import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AchievementCodeType, type LessonResponse } from "@api/dtos";
import type { ParsedLessonExport } from "@app-types/types";
import { useUnlockAchievementMutation } from "@hooks/AchievementQueryHooks";

type ExportFormat = "csv" | "json";
type SeparatorOption = "default" | "custom";

type Props = {
    lesson: LessonResponse | undefined;
    onClose: () => void;
};

export default function ExportLesson({ lesson, onClose }: Props) {
    const { t } = useTranslation();
    const { unlock } = useUnlockAchievementMutation();

    const containerRef = useRef<HTMLDivElement>(null);
    const wordSeparatorInputRef = useRef<HTMLInputElement>(null);
    const cardSeparatorInputRef = useRef<HTMLInputElement>(null);

    const [format, setFormat] = useState<ExportFormat>("csv");

    const [wordSeparatorOption, setWordSeparatorOption] = useState<SeparatorOption>("default");
    const [customWordSeparator, setCustomWordSeparator] = useState("");
    const [cardSeparatorOption, setCardSeparatorOption] = useState<SeparatorOption>("default");
    const [customCardSeparator, setCustomCardSeparator] = useState("");

    const [includeLessonDetails, setIncludeLessonDetails] = useState(false);
    const [includeImages, setIncludeImages] = useState(false);
    const [includeProgress, setIncludeProgress] = useState(false);

    const [copied, setCopied] = useState(false);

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

    const selectWordSeparatorOption = (option: SeparatorOption) => {
        setWordSeparatorOption(option);
        if (option === "custom") wordSeparatorInputRef.current?.focus();
    };

    const selectCardSeparatorOption = (option: SeparatorOption) => {
        setCardSeparatorOption(option);
        if (option === "custom") cardSeparatorInputRef.current?.focus();
    };

    const handleWordSeparatorBlur = () => {
        if (customWordSeparator.trim() === "") setWordSeparatorOption("default");
    };

    const handleCardSeparatorBlur = () => {
        if (customCardSeparator.trim() === "") setCardSeparatorOption("default");
    };

    const resolveEscapes = (value: string) =>
        value.replace(/\\t/g, "\t").replace(/\\n/g, "\n");

    const effectiveWordSeparator = wordSeparatorOption === "default"
        ? "\t"
        : (resolveEscapes(customWordSeparator) || "\t");

    const effectiveCardSeparator = cardSeparatorOption === "default"
        ? "\n"
        : (resolveEscapes(customCardSeparator) || "\n");

    const csvOutput = useMemo(() => {
        if (!lesson) return "";

        const sanitize = (value: string | null | undefined) =>
            (value ?? "").replace(/\n/g, " ").trim();

        return lesson.cards
            .map(c => `${sanitize(c.card.term)}${effectiveWordSeparator}${sanitize(c.card.definition)}`)
            .join(effectiveCardSeparator);
    }, [lesson, effectiveWordSeparator, effectiveCardSeparator]);

    const jsonOutput = useMemo(() => {
        if (!lesson) return "";

        const result: ParsedLessonExport = {};

        if (includeLessonDetails) {
            result.topic = lesson.topic;
            result.title = lesson.title;
            result.description = lesson.description;
            result.lessonImageUrl = lesson.lessonImageUrl;
            result.createdAt = lesson.createdAt;
            result.tags = lesson.tags;
            result.fromLanguage = lesson.fromLanguage;
            result.toLanguage = lesson.toLanguage;
        }

        result.cards = lesson.cards.map(({ card, progress }) => {
            const cardOutput: NonNullable<ParsedLessonExport["cards"]>[number] = {
                term: card.term,
                definition: card.definition,
            };

            if (includeImages) {
                cardOutput.termImageUrl = card.termImageUrl;
                cardOutput.definitionImageUrl = card.definitionImageUrl;
            }

            if (includeProgress) {
                cardOutput.status = progress.status;
                cardOutput.stability = progress.stability;
                cardOutput.difficulty = progress.difficulty;
                cardOutput.nextRepetitionAtUtc = progress.nextRepetitionAt;
            }

            return cardOutput;
        });

        return JSON.stringify(result, null, 2);
    }, [lesson, includeLessonDetails, includeImages, includeProgress]);

    if (!lesson) return null;

    const output = format === "csv" ? csvOutput : jsonOutput;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(output);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);

            if (lesson.isAuthor)
                unlock(AchievementCodeType.LessonExporter);
        } catch {
            // ігноруємо — кнопка просто не покаже "Copied"
        }
    };

    return (
        <div
            ref={containerRef}
            className="absolute right-0 top-[calc(100%+0.6cqw)] z-50 w-[30cqw]
            bg-primary rounded-[1cqw] shadow-default border border-hint/10 p-[1.2cqw]
            flex flex-col gap-[1.2cqw]"
        >
            <div className="flex items-center justify-between">
                <p className="select-none font-default font-semibold text-addLesson-default text-text">
                    {t("Lesson.Export.Title")}
                </p>

                <div className="flex items-center gap-[0.3cqw] rounded-[0.7cqw] bg-hint/10 p-[0.25cqw]">
                    <button
                        type="button"
                        onClick={() => setFormat("csv")}
                        className={`select-none rounded-[0.5cqw] px-[1cqw] py-[0.4cqw] text-addLesson-small font-default font-semibold
                        transition-colors ${format === "csv" ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                    >
                        CSV
                    </button>
                    <button
                        type="button"
                        onClick={() => setFormat("json")}
                        className={`select-none rounded-[0.5cqw] px-[1cqw] py-[0.4cqw] text-addLesson-small font-default font-semibold
                        transition-colors ${format === "json" ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                    >
                        JSON
                    </button>
                </div>
            </div>

            {format === "csv" && (
                <div className="flex flex-col">
                    <SeparatorField
                        label={t("Lesson.Export.BetweenWords")}
                        defaultLabel={t("Lesson.Export.Tab")}
                        customLabel={t("Lesson.Export.Custom")}
                        placeholder={t("Lesson.Export.CustomPlaceholder")}
                        option={wordSeparatorOption}
                        onSelect={selectWordSeparatorOption}
                        value={customWordSeparator}
                        onValueChange={setCustomWordSeparator}
                        onBlur={handleWordSeparatorBlur}
                        inputRef={wordSeparatorInputRef}
                    />
                    <SeparatorField
                        label={t("Lesson.Export.BetweenCards")}
                        defaultLabel={t("Lesson.Export.NewLine")}
                        customLabel={t("Lesson.Export.Custom")}
                        placeholder={t("Lesson.Export.CustomPlaceholder")}
                        option={cardSeparatorOption}
                        onSelect={selectCardSeparatorOption}
                        value={customCardSeparator}
                        onValueChange={setCustomCardSeparator}
                        onBlur={handleCardSeparatorBlur}
                        inputRef={cardSeparatorInputRef}
                    />
                </div>
            )}

            {format === "json" && (
                <div className="flex flex-col gap-[0.5cqw]">
                    <ToggleRow
                        label={t("Lesson.Export.LessonDetails")}
                        hint={t("Lesson.Export.LessonDetailsHint")}
                        checked={includeLessonDetails}
                        onChange={() => setIncludeLessonDetails(v => !v)}
                    />

                    <div className="flex items-center gap-[0.7cqw] rounded-[0.7cqw] px-[0.2cqw] py-[0.5cqw] opacity-60">
                        <Checkbox checked disabled onChange={() => { }} />
                        <div className="flex flex-col">
                            <span className="font-default font-medium text-addLesson-small text-text">
                                {t("Lesson.Export.TermDefinition")}
                            </span>
                            <span className="font-default text-[1.1cqw] text-hint">
                                {t("Lesson.Export.AlwaysIncluded")}
                            </span>
                        </div>
                    </div>

                    <ToggleRow
                        label={t("Lesson.Export.IncludeImages")}
                        hint={t("Lesson.Export.IncludeImagesHint")}
                        checked={includeImages}
                        onChange={() => setIncludeImages(v => !v)}
                    />

                    <ToggleRow
                        label={t("Lesson.Export.IncludeProgress")}
                        hint={t("Lesson.Export.IncludeProgressHint")}
                        checked={includeProgress}
                        onChange={() => setIncludeProgress(v => !v)}
                    />
                </div>
            )}

            <div className="flex flex-col gap-[0.6cqw]">
                <pre className="w-full max-h-[12cqw] overflow-auto rounded-[0.7cqw] bg-hint/5 border border-hint/15
                px-[1cqw] py-[0.8cqw] font-mono text-[1.1cqw] text-text whitespace-pre-wrap break-all">
                    {output || t("Lesson.Export.EmptyPreview")}
                </pre>

                <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center justify-center gap-[0.6cqw] select-none rounded-[0.8cqw]
                    px-[1.4cqw] py-[0.8cqw] font-default font-semibold text-addLesson-small text-white
                    bg-accent hover:bg-accent/90 transition-colors"
                >
                    {copied ? (
                        <>
                            <CheckIcon className="w-[1.2cqw] h-[1.2cqw]" />
                            {t("Lesson.Export.Copied")}
                        </>
                    ) : (
                        <>
                            <CopyIcon className="w-[1.2cqw] h-[1.2cqw]" />
                            {t("Lesson.Export.CopyToClipboard")}
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

type SeparatorFieldProps = {
    label: string;
    defaultLabel: string;
    customLabel: string;
    placeholder: string;
    option: SeparatorOption;
    onSelect: (option: SeparatorOption) => void;
    value: string;
    onValueChange: (value: string) => void;
    onBlur: () => void;
    inputRef: React.RefObject<HTMLInputElement | null>;
};

function SeparatorField({
    label,
    defaultLabel,
    customLabel,
    placeholder,
    option,
    onSelect,
    value,
    onValueChange,
    onBlur,
    inputRef,
}: SeparatorFieldProps) {
    return (
        <div className="flex flex-col gap-[0.5cqw] flex-1">
            <p className="select-none font-default font-semibold text-addLesson-small text-text">
                {label}
            </p>
            <div className="flex items-center gap-[0.3cqw] rounded-[0.7cqw] bg-hint/10 p-[0.25cqw]">
                <button
                    type="button"
                    onClick={() => onSelect("default")}
                    className={`flex-1 select-none rounded-[0.5cqw] py-[0.5cqw] text-addLesson-small font-default font-semibold
                    transition-colors ${option === "default" ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                >
                    {defaultLabel}
                </button>
                <button
                    type="button"
                    onClick={() => onSelect("custom")}
                    className={`flex-1 select-none rounded-[0.5cqw] py-[0.5cqw] text-addLesson-small font-default font-semibold
                    transition-colors ${option === "custom" ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                >
                    {customLabel}
                </button>
            </div>
            <input
                ref={inputRef}
                type="text"
                maxLength={10}
                placeholder={placeholder}
                value={value}
                onFocus={() => onSelect("custom")}
                onChange={(e) => onValueChange(e.target.value)}
                onBlur={onBlur}
                className={`w-full rounded-[0.6cqw] border border-hint/30 focus:border-accent/50
                px-[1cqw] py-[0.6cqw] text-addLesson-small font-default text-text placeholder:text-hint
                outline-none transition-all duration-200
                ${option === "custom" ? "opacity-100 max-h-[3cqw]" : "opacity-0 max-h-0 py-0 border-0 pointer-events-none"}`}
            />
        </div>
    );
}

function ToggleRow({
    label,
    hint,
    checked,
    onChange,
}: {
    label: string;
    hint: string;
    checked: boolean;
    onChange: () => void;
}) {
    return (
        <label
            onClick={onChange}
            className="flex items-center gap-[0.7cqw] rounded-[0.7cqw] px-[0.2cqw] py-[0.5cqw]
            cursor-pointer select-none hover:bg-hint/5 transition-colors"
        >
            <Checkbox checked={checked} onChange={onChange} />
            <div className="flex flex-col">
                <span className="font-default font-medium text-addLesson-small text-text">
                    {label}
                </span>
                <span className="font-default text-[1.1cqw] text-hint">
                    {hint}
                </span>
            </div>
        </label>
    );
}

function Checkbox({ checked, onChange, disabled = false }: { checked: boolean; onChange: () => void; disabled?: boolean }) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={(e) => {
                e.stopPropagation();
                onChange();
            }}
            className={`flex items-center justify-center shrink-0 w-[1.5cqw] h-[1.5cqw] rounded-[0.4cqw]
            border-[1.5px] transition-colors
            ${disabled ? "cursor-default" : ""}
            ${checked ? "bg-accent border-accent" : "border-hint/40 hover:border-accent/50"}`}
        >
            {checked && <CheckIcon className="w-[1.1cqw] h-[1.1cqw] text-white" />}
        </button>
    );
}

function CopyIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <rect x="9" y="9" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="2" />
        </svg>
    );
}

function CheckIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}