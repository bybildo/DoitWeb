export type ParsedLessonImport = {
    topic?: string | null;
    title?: string | null;
    description?: string | null;
    lessonImageUrl?: string | null;
    createdAt?: string | null;
    tags?: string[] | null;
    fromLanguage?: string | null;
    toLanguage?: string | null;
    cards: CardResponse[];
};

import type { CardResponse } from "@api/dtos";
import CheckIcon from "@components/icons/check";
import CopyIcon from "@components/icons/copy";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

type SeparatorOption = "default" | "custom";
type ImportFormat = "text" | "json";
type JsonParseResult =
    | { type: "simple"; data: CardResponse[] }
    | { type: "expanded"; data: ParsedLessonImport };

type Props = {
    onCancel: () => void;
    onImport: (cards: CardResponse[]) => void;
    onExpandedImport: (json: ParsedLessonImport) => void;
};

const JSON_EXAMPLE = `[
  { "term": "Bonjour", "definition": "Hello" },
  { "term": "Merci", "definition": "Thank you" }
]`;

export default function ImportFromText({ onCancel, onImport, onExpandedImport }: Props) {
    const { t } = useTranslation();
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const betweenWordsInputRef = useRef<HTMLInputElement>(null);
    const betweenCardsInputRef = useRef<HTMLInputElement>(null);

    const [format, setFormat] = useState<ImportFormat>("text");
    const [selectedWordsOption, setSelectedWordsOption] = useState<SeparatorOption>("default");
    const [selectedCardsOption, setSelectedCardsOption] = useState<SeparatorOption>("default");
    const [exampleCards, setExampleCards] = useState<CardResponse[]>([]);
    const [jsonError, setJsonError] = useState<string | null>(null);
    const [exampleCopied, setExampleCopied] = useState(false);

    const autoResize = () => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
    };

    useEffect(() => {
        if (format === "text") {
            updatePlaceholder();
            getCards(true);
        } else {
            setJsonError(null);
            parseJson(true);
        }
    }, [format]);

    useEffect(() => {
        if (format !== "text") return;
        updatePlaceholder();
        getCards(true);
    }, [selectedWordsOption, selectedCardsOption]);

    const handleKeyDown = (
        e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>,
        ref: React.RefObject<HTMLTextAreaElement | HTMLInputElement | null>
    ) => {
        const textarea = ref.current;
        if (!textarea) return;
        if (e.key === "Tab") {
            if (format === "json" && ref === textareaRef) return;
            e.preventDefault();
            const start = textarea.selectionStart ?? 0;
            const end = textarea.selectionEnd ?? 0;
            const value = textarea.value;
            if (ref === textareaRef) {
                textarea.value = value.substring(0, start) + "\t" + value.substring(end);
                textarea.selectionStart = textarea.selectionEnd = start + 1;
            } else {
                if (value.length > 10) return;
                textarea.value = value.substring(0, start) + "\\t" + value.substring(end);
                textarea.selectionStart = textarea.selectionEnd = start + 2;
            }
        }
        if (e.key === "Enter") {
            if (ref === textareaRef) return;
            e.preventDefault();
            const start = textarea.selectionStart ?? 0;
            const end = textarea.selectionEnd ?? 0;
            const value = textarea.value;
            if (value.length > 10) return;
            textarea.value = value.substring(0, start) + "\\n" + value.substring(end);
            textarea.selectionStart = textarea.selectionEnd = start + 2;
        }
    };

    const selectWordsOption = (option: SeparatorOption) => {
        setSelectedWordsOption(option);
        if (option === "custom") betweenWordsInputRef.current?.focus();
    };

    const selectCardsOption = (option: SeparatorOption) => {
        setSelectedCardsOption(option);
        if (option === "custom") betweenCardsInputRef.current?.focus();
    };

    const handleWordsUnFocus = () => {
        const input = betweenWordsInputRef.current?.value ?? "";
        if (!input.includes(" ") && input.length < 1) setSelectedWordsOption("default");
        getCards(true);
    };

    const handleCardsUnFocus = () => {
        const input = betweenCardsInputRef.current?.value ?? "";
        if (!input.includes(" ") && input.length < 1) setSelectedCardsOption("default");
        getCards(true);
    };

    function getSeparators(): { wordSeparator: string; cardSeparator: string } {
        let wordSeparator =
            selectedWordsOption === "default" ? "\t" : betweenWordsInputRef.current?.value ?? "";
        let cardSeparator =
            selectedCardsOption === "default" ? "\n" : betweenCardsInputRef.current?.value ?? "";

        wordSeparator = wordSeparator.replace(/\\t/g, "\t").replace(/\\n/g, "\n");
        cardSeparator = cardSeparator.replace(/\\t/g, "\t").replace(/\\n/g, "\n");
        return { wordSeparator, cardSeparator };
    }

    function updatePlaceholder() {
        const textarea = textareaRef.current;
        if (!textarea) return;
        const { wordSeparator, cardSeparator } = getSeparators();
        textarea.placeholder =
            "Term" + wordSeparator + "Definition" + cardSeparator +
            "Term" + wordSeparator + "Definition" + cardSeparator +
            "Term" + wordSeparator + "Definition";
    }

    function getCards(isExample: true): void;
    function getCards(isExample: false): CardResponse[];
    function getCards(isExample: boolean): CardResponse[] | void {
        const userInput = textareaRef.current?.value ?? "";
        if (userInput === "") {
            if (isExample) setExampleCards([]);
            return isExample ? undefined : [];
        }

        const { wordSeparator, cardSeparator } = getSeparators();
        const cards: CardResponse[] = [];

        if (wordSeparator !== cardSeparator) {
            const lines = userInput.split(cardSeparator);
            for (let i = 0; i < lines.length; i++) {
                const separatorIndex = lines[i].indexOf(wordSeparator);
                if (separatorIndex !== -1) {
                    const term = lines[i].slice(0, separatorIndex);
                    const definition = lines[i].slice(separatorIndex + wordSeparator.length);
                    cards.push({ term, definition } as CardResponse);
                } else {
                    cards.push({ term: lines[i], definition: "" } as CardResponse);
                }
                if (isExample && i === 2) {
                    setExampleCards(cards);
                    return;
                }
            }
        } else {
            const parts = userInput.split(wordSeparator);
            for (let i = 0; i < parts.length; i += 2) {
                const term = parts[i];
                const definition = parts[i + 1] ?? "";
                cards.push({ term, definition } as CardResponse);
                if (isExample && cards.length === 3) {
                    setExampleCards(cards);
                    return;
                }
            }
        }
        if (isExample) {
            setExampleCards(cards);
            return;
        }
        return cards;
    }

    function validateCardsArray(parsedArray: unknown[]): CardResponse[] {
        return parsedArray.map((item, index) => {
            if (typeof item !== "object" || item === null) {
                throw new Error(t("Import.Text.JsonInvalidItem", { index: index + 1 }));
            }
            const card = item as Record<string, unknown>;
            if (
                !["term", "definition", "termImageUrl", "definitionImageUrl"].every(
                    key =>
                        typeof card[key] === "string" ||
                        card[key] === null ||
                        card[key] === undefined
                )
            ) {
                throw new Error(t("Import.Text.JsonInvalidItem", { index: index + 1 }));
            }
            return {
                id: 0,
                term: card.term as string | null | undefined,
                definition: card.definition as string | null | undefined,
                termImageUrl: card.termImageUrl as string | null | undefined,
                definitionImageUrl: card.definitionImageUrl as string | null | undefined,
                definitionWordCount: 0,
                termWordCount: 0,
                isCustomDefinitionAudio: false,
                isCustomTermAudio: false,
            };
        });
    }

    function parseJsonContent(): JsonParseResult {
        const userInput = textareaRef.current?.value ?? "";
        if (!userInput.trim()) return { type: "simple", data: [] };

        let parsed: unknown;
        try {
            parsed = JSON.parse(userInput);
        } catch {
            throw new Error(t("Import.Text.JsonInvalid"));
        }

        if (Array.isArray(parsed)) {
            return { type: "simple", data: validateCardsArray(parsed) };
        }

        if (typeof parsed === "object" && parsed !== null) {
            const obj = parsed as Record<string, unknown>;

            if (obj.cards !== undefined && obj.cards !== null && !Array.isArray(obj.cards)) {
                throw new Error(t("Import.Text.JsonNotArray"));
            }

            const validCards = Array.isArray(obj.cards) ? validateCardsArray(obj.cards) : [];

            return {
                type: "expanded",
                data: {
                    topic: obj.topic as string | null | undefined,
                    title: obj.title as string | null | undefined,
                    description: obj.description as string | null | undefined,
                    lessonImageUrl: obj.lessonImageUrl as string | null | undefined,
                    createdAt: obj.createdAt as string | null | undefined,
                    tags: obj.tags as string[] | null | undefined,
                    fromLanguage: obj.fromLanguage as string | null | undefined,
                    toLanguage: obj.toLanguage as string | null | undefined,
                    cards: validCards
                }
            };
        }

        throw new Error(t("Import.Text.JsonNotArray"));
    }

    function parseJson(isExample: boolean): JsonParseResult | void {
        try {
            const result = parseJsonContent();
            setJsonError(null);

            if (isExample) {
                const cardsForPreview = result.type === "simple" ? result.data : result.data.cards;
                setExampleCards(cardsForPreview.slice(0, 3));
                return;
            }

            return result;
        } catch (err: any) {
            setJsonError(err.message);
            if (isExample) setExampleCards([]);
            return isExample ? undefined : { type: "simple", data: [] };
        }
    }

    const handleImportClick = () => {
        if (format === "text") {
            const cards = getCards(false);
            if (cards && cards.length > 0) onImport(cards);
        } else {
            const result = parseJson(false);
            if (result) {
                if (result.type === "simple" && result.data.length > 0) {
                    onImport(result.data);
                } else if (result.type === "expanded") {
                    onExpandedImport(result.data);
                }
            }
        }
    };

    const handleCopyExample = async () => {
        try {
            await navigator.clipboard.writeText(JSON_EXAMPLE);
        } catch {

        }
        setExampleCopied(true);
        setTimeout(() => setExampleCopied(false), 1500);
    };

    return (
        <div className="flex flex-col gap-[2.5cqw]">
            <div className="flex flex-col gap-[1cqw]">
                <div className="flex items-center justify-between gap-[1cqw]">
                    <p className="select-none font-default font-semibold text-addLesson-default text-text">
                        {t("Import.Text.Title")}
                    </p>
                    <div className="flex items-center gap-[0.3cqw] rounded-[0.8cqw] bg-hint/10 p-[0.3cqw]">
                        <button
                            type="button"
                            onClick={() => setFormat("text")}
                            className={`select-none rounded-[0.6cqw] px-[1cqw] py-[0.5cqw] text-addLesson-small font-default font-semibold
                            transition-colors ${format === "text" ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                        >
                            {t("Import.Text.FormatText")}
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormat("json")}
                            className={`select-none rounded-[0.6cqw] px-[1cqw] py-[0.5cqw] text-addLesson-small font-default font-semibold
                            transition-colors ${format === "json" ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                        >
                            {t("Import.Text.FormatJson")}
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-[0.8cqw]">
                    <div className="relative">
                        <textarea
                            maxLength={160000}
                            translate="no"
                            ref={textareaRef}
                            placeholder={format === "json" ? JSON_EXAMPLE : undefined}
                            className={`w-full min-h-[16cqw] max-h-[16cqw] resize-none outline-none rounded-[0.8cqw]
                            border bg-primary px-[1.2cqw] pt-[1.2cqw] font-default font-normal text-addLesson-default
                            text-text leading-[2.3cqw] placeholder:text-hint transition-colors
                            ${format === "json" ? "font-mono! pb-[3.2cqw]" : "pb-[1.2cqw]"}
                            ${jsonError ? "border-error/50 focus:border-error" : "border-hint/30 focus:border-accent/50"}`}
                            onChange={() => {
                                autoResize();
                                if (format === "text") getCards(true);
                                else parseJson(true);
                            }}
                            onKeyDown={(e) => handleKeyDown(e, textareaRef)}
                        ></textarea>

                        {format === "json" && (
                            <button
                                type="button"
                                onClick={handleCopyExample}
                                className="absolute left-[1cqw] bottom-[0.8cqw] flex items-center gap-[0.5cqw]
                                select-none rounded-[0.6cqw] px-[0.9cqw] py-[0.4cqw]
                                font-default font-semibold text-[1.2cqw] transition-colors
                                bg-hint/10 text-hint hover:bg-accent/10 hover:text-accent"
                            >
                                {exampleCopied ? (
                                    <>
                                        <CheckIcon className="w-[1.2cqw] h-[1.2cqw]" />
                                        {t("Import.Text.Copied")}
                                    </>
                                ) : (
                                    <>
                                        <CopyIcon className="w-[1.2cqw] h-[1.2cqw]" />
                                        {t("Import.Text.CopyExample")}
                                    </>
                                )}
                            </button>
                        )}
                    </div>

                    {format === "json" && jsonError && (
                        <p className="select-none font-default font-medium text-addLesson-small text-error">
                            {jsonError}
                        </p>
                    )}

                    <div className="flex gap-[1cqw] justify-end">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="select-none rounded-[0.8cqw] px-[1.4cqw] py-[0.7cqw]
                        font-default font-semibold text-addLesson-small text-hint
                        border border-hint/30 hover:bg-hint/10 transition-colors"
                        >
                            {t("Import.Text.Cancel")}
                        </button>
                        <button
                            type="button"
                            onClick={handleImportClick}
                            className="select-none rounded-[0.8cqw] px-[1.4cqw] py-[0.7cqw]
                        font-default font-semibold text-addLesson-small text-white
                        bg-accent hover:bg-accent/90 transition-colors"
                        >
                            {t("Import.Text.Import")}
                        </button>
                    </div>
                </div>
            </div>

            {format === "text" && (
                <div className="flex flex-row gap-[1.7cqw]">
                    <SeparatorControl
                        label={t("Import.Text.BetweenWords")}
                        defaultLabel={t("Import.Text.Tab")}
                        customLabel={t("Import.Text.Custom")}
                        placeholder={t("Import.Text.CustomPlaceholder")}
                        option={selectedWordsOption}
                        onSelect={selectWordsOption}
                        inputRef={betweenWordsInputRef}
                        onInputChange={updatePlaceholder}
                        onInputBlur={handleWordsUnFocus}
                        onInputKeyDown={(e) => handleKeyDown(e, betweenWordsInputRef)}
                    />
                    <SeparatorControl
                        label={t("Import.Text.BetweenCards")}
                        defaultLabel={t("Import.Text.NewLine")}
                        customLabel={t("Import.Text.Custom")}
                        placeholder={t("Import.Text.CustomPlaceholder")}
                        option={selectedCardsOption}
                        onSelect={selectCardsOption}
                        inputRef={betweenCardsInputRef}
                        onInputChange={updatePlaceholder}
                        onInputBlur={handleCardsUnFocus}
                        onInputKeyDown={(e) => handleKeyDown(e, betweenCardsInputRef)}
                    />
                </div>
            )}

            <div className="flex flex-col gap-[0.8cqw]">
                <p className="select-none font-default font-semibold text-addLesson-default text-text">
                    {t("Import.Text.Preview")}
                </p>
                <div className="flex flex-col gap-[0.6cqw]">
                    {(exampleCards.length > 0 ? exampleCards : [{ term: "", definition: "" }]).map(
                        (card, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-[1.2cqw] rounded-[0.8cqw]
                                border border-hint/20 px-[1.2cqw] py-[1cqw]"
                            >
                                <p className="flex-1 truncate font-default text-addLesson-default text-text">
                                    {card.term || <span className="text-hint">{t("Import.Text.Term")}</span>}
                                </p>
                                <span className="w-px h-[1.4cqw] bg-hint/20" />
                                <p className="flex-1 truncate font-default text-addLesson-default text-text">
                                    {card.definition || <span className="text-hint">{t("Import.Text.Definition")}</span>}
                                </p>
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}

type SeparatorControlProps = {
    label: string;
    defaultLabel: string;
    customLabel: string;
    placeholder: string;
    option: SeparatorOption;
    onSelect: (option: SeparatorOption) => void;
    inputRef: React.RefObject<HTMLInputElement | null>;
    onInputChange: () => void;
    onInputBlur: () => void;
    onInputKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
};

function SeparatorControl({
    label,
    defaultLabel,
    customLabel,
    placeholder,
    option,
    onSelect,
    inputRef,
    onInputChange,
    onInputBlur,
    onInputKeyDown,
}: SeparatorControlProps) {
    return (
        <div className="flex flex-col gap-[0.6cqw] flex-1">
            <p className="select-none font-default font-semibold text-addLesson-default text-text">
                {label}
            </p>
            <div className="flex items-center gap-[0.4cqw] rounded-[0.8cqw] bg-hint/10 p-[0.3cqw]">
                <button
                    type="button"
                    onClick={() => onSelect("default")}
                    className={`flex-1 select-none rounded-[0.6cqw] py-[0.6cqw] text-addLesson-small font-default font-semibold
                    transition-colors ${option === "default" ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                >
                    {defaultLabel}
                </button>
                <button
                    type="button"
                    onClick={() => onSelect("custom")}
                    className={`flex-1 select-none rounded-[0.6cqw] py-[0.6cqw] text-addLesson-small font-default font-semibold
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
                onFocus={() => onSelect("custom")}
                onChange={onInputChange}
                onBlur={onInputBlur}
                onKeyDown={onInputKeyDown}
                className={`w-full rounded-[0.6cqw] border border-hint/30 focus:border-accent/50
                px-[1cqw] py-[0.6cqw] text-addLesson-small font-default text-text placeholder:text-hint
                outline-none transition-all duration-200
                ${option === "custom" ? "opacity-100 max-h-[3cqw]" : "opacity-0 max-h-0 py-0 border-0 pointer-events-none"}`}
            />
        </div>
    );
}