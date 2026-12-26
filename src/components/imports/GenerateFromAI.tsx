import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { AiLessonGeneratorRequest } from "@api/dtos";
import type { CardResponse } from "@api/dtos";
import type { AiLessonGeneratorWithFileRequest } from "@app-types/types";
import { generateLesson, generateLessonWithFile } from "@api/importApi";
import { useAddLessonBuild } from "@contexts/AddLessonContext";
import { useAddLessonUiLoader } from "@hooks/useAddLessonUiLoader";
import SelectWithDropdown from "@components/SelectWithDropdown";
import Spinner from "@components/ui/Spinner";
import PaperclipIcon from "@components/icons/paperc";
import FileIcon from "@components/icons/file";
import CloseIcon from "@components/icons/close";

const MAX_PROMPT_LENGTH = 2000;
const MIN_CARDS = 1;
const MAX_CARDS = 50;
const DEFAULT_CARDS_COUNT = 10;
const CARDS_STEP = 5;
const MAX_FILE_SIZE_MB = 10;
const ALLOWED_EXTENSIONS = [".txt", ".md", ".csv", ".json", ".xml", ".html", ".pdf", ".docx", ".pptx", ".jpg", ".jpeg", ".png", ".webp", ".xlsx" ];

const PROMPT_SUGGESTIONS_KEYS = [
    "Import.Generate.Suggestions.Vocabulary",
    "Import.Generate.Suggestions.History",
    "Import.Generate.Suggestions.Interview",
    "Import.Generate.Suggestions.Science",
];

type Props = {
    onCancel: () => void;
    onImport: (Cards: CardResponse[]) => void;
};

export default function GenerateFromAI({ onCancel, onImport }: Props) {
    const { t } = useTranslation();
    const { tags, topic, setTopic, termLanguageCode, setTermLanguageCode,
        definitionLanguageCode, setDefinitionLanguageCode, setGeneratedToken } = useAddLessonBuild();

    const { topicSearch, setTopicSearch, topicSearchElements, languageCodes,
        termLanguageCodeSearch, setTermLanguageCodeSearch,
        definitionLanguageCodeSearch, setDefinitionLanguageCodeSearch } =
        useAddLessonUiLoader({ type: "new", tags, topic, setTopic, termLanguageCode, setTermLanguageCode, definitionLanguageCode, setDefinitionLanguageCode });

    const fileInputRef = useRef<HTMLInputElement>(null);

    const [userPrompt, setUserPrompt] = useState("");
    const [cardsCount, setCardsCount] = useState(DEFAULT_CARDS_COUNT);
    const [attachedFile, setAttachedFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const canGenerate = (userPrompt.trim().length > 0 || attachedFile !== null) && !isLoading;

    const adjustCardsCount = (delta: number) => {
        setCardsCount((prev) => Math.min(MAX_CARDS, Math.max(MIN_CARDS, prev + delta)));
    };

    const getExtension = (fileName: string) => {
        const dotIndex = fileName.lastIndexOf(".");
        return dotIndex === -1 ? "" : fileName.slice(dotIndex).toLowerCase();
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const handleAttachClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        const extension = getExtension(file.name);
        if (!ALLOWED_EXTENSIONS.includes(extension)) {
            setFileError(t("Import.Generate.FileTypeError", { types: ALLOWED_EXTENSIONS.join(", ") }));
            return;
        }

        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            setFileError(t("Import.Generate.FileSizeError", { size: MAX_FILE_SIZE_MB }));
            return;
        }

        setFileError(null);
        setAttachedFile(file);
    };

    const removeFile = () => {
        setAttachedFile(null);
        setFileError(null);
    };

    const runGenerate = async () => {
        if (!userPrompt.trim() && !attachedFile) return;

        setIsLoading(true);
        setError(null);

        try {
            let cards: CardResponse[];

            if (attachedFile) {
                const request: AiLessonGeneratorWithFileRequest = {
                    topic: topic ?? "",
                    userPrompt: userPrompt.trim() || undefined,
                    cardsCount,
                    fromLanguage: termLanguageCode ?? null,
                    toLanguage: definitionLanguageCode ?? null,
                    file: attachedFile,
                };
                const response = await generateLessonWithFile(request);
                cards = response.cards!;

                if (response.creationToken) {
                    setGeneratedToken(response.creationToken);
                }
            } else {
                const request: AiLessonGeneratorRequest = {
                    topic: topic ?? null,
                    userPrompt: userPrompt.trim(),
                    cardsCount,
                    fromLanguage: termLanguageCode,
                    toLanguage: definitionLanguageCode,
                };
                const response = await generateLesson(request);
                cards = response.cards!;

                if (response.creationToken) {
                    setGeneratedToken(response.creationToken);
                }
            }

            onImport(cards);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-[2cqw]">
            {/* Header */}
            <div className="flex items-center gap-[1.2cqw]">
                <div className="flex flex-col gap-[1cqw]">
                    <p className="select-none font-default font-semibold text-addLesson-default text-text">
                        {t("Import.Generate.Title")}
                    </p>
                    <p className="select-none font-default font-normal text-addLesson-small text-hint">
                        {t("Import.Generate.Description")}
                    </p>
                </div>
            </div>

            {/* Prompt */}
            <div className="flex flex-col gap-[0.8cqw]">
                <div className="relative">
                    <textarea
                        value={userPrompt}
                        onChange={(e) => setUserPrompt(e.target.value)}
                        maxLength={MAX_PROMPT_LENGTH}
                        disabled={isLoading}
                        placeholder={
                            attachedFile
                                ? t("Import.Generate.PromptPlaceholderWithFile")
                                : t("Import.Generate.PromptPlaceholder")
                        }
                        className="w-full min-h-[9cqw] resize-none outline-none rounded-[1cqw]
                        border-[1.5px] border-hint/25 focus:border-accent bg-primary placeholder:select-none
                        px-[1.3cqw] pt-[1.1cqw] pb-[1.8cqw] font-default font-normal text-addLesson-default
                        text-text leading-[1.6cqw] placeholder:text-hint/70 transition-colors disabled:opacity-50"
                    />
                    <p className="select-none absolute right-[1cqw] bottom-[0.7cqw] font-default text-addLesson-small text-hint/70">
                        {userPrompt.length}/{MAX_PROMPT_LENGTH}
                    </p>
                </div>

                {!userPrompt && !attachedFile && !isLoading && (
                    <div className="flex flex-wrap gap-[0.6cqw]">
                        {PROMPT_SUGGESTIONS_KEYS.map((key) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setUserPrompt(t(key))}
                                className="select-none rounded-[2cqw] px-[1.1cqw] py-[0.5cqw]
                                font-default text-addLesson-small text-hint
                                border border-hint/25 hover:border-accent/40 hover:text-accent
                                bg-hint/5 hover:bg-accent/5 transition-colors"
                            >
                                {t(key)}
                            </button>
                        ))}
                    </div>
                )}

                  {/* Attach file row */}
                <div className="flex flex-col gap-[0.6cqw]">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={ALLOWED_EXTENSIONS.join(",")}
                        onChange={handleFileSelected}
                        className="hidden"
                    />

                    {!attachedFile ? (
                        <button
                            type="button"
                            onClick={handleAttachClick}
                            disabled={isLoading}
                            className="flex items-center gap-[0.6cqw] self-start select-none rounded-[0.7cqw]
                            px-[1cqw] py-[0.6cqw] font-default font-medium text-addLesson-small text-hint
                            border border-dashed border-hint/35 hover:border-accent/40 hover:text-accent hover:bg-accent/5
                            transition-colors disabled:opacity-50"
                        >
                            <PaperclipIcon className="w-[1.3cqw] h-[1.3cqw]" />
                            {t("Import.Generate.AttachFile")}
                        </button>
                    ) : (
                        <div className="flex items-center gap-[0.8cqw] self-start rounded-[0.7cqw]
                        border border-accent/25 bg-accent/5 px-[1cqw] py-[0.6cqw]">
                            <FileIcon className="w-[1.4cqw] h-[1.4cqw] text-accent shrink-0" />
                            <div className="flex flex-col leading-tight">
                                <p className="select-none font-default font-medium text-addLesson-small text-text max-w-[18cqw] truncate">
                                    {attachedFile.name}
                                </p>
                                <p className="select-none font-default text-[1.1cqw] text-hint">
                                    {formatFileSize(attachedFile.size)}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={removeFile}
                                disabled={isLoading}
                                className="flex items-center justify-center w-[1.8cqw] h-[1.8cqw] rounded-full
                                text-hint hover:text-error hover:bg-error/10 transition-colors disabled:opacity-50"
                            >
                                <CloseIcon className="w-[1cqw] h-[1cqw]" />
                            </button>
                        </div>
                    )}

                    {fileError && (
                        <p className="select-none font-default font-medium text-addLesson-small text-error">
                            {fileError}
                        </p>
                    )}
                </div>
            </div>

            {/* Settings card */}
            <div className="flex flex-col gap-[1.5cqw] rounded-[1cqw] border border-hint/15 bg-hint/5 px-[1.3cqw] py-[1.3cqw]">
                <div className="flex flex-row justify-between items-end gap-[1.7cqw]">
                    <div className="flex flex-col gap-[0.6cqw] flex-1">
                        <p className="select-none font-default font-semibold text-addLesson-small text-hint">
                            {t("Import.Generate.TopicLabel")}
                        </p>
                        <SelectWithDropdown className="w-full! h-[4cqw]! text-addLesson-default!" type="outline"
                            buttonClassName="rounded-[0.8cqw]! px-[1.2cqw]! bg-primary!"
                            searchString={topicSearch} setSearchString={setTopicSearch}
                            maxVisibleItems={3} items={topicSearchElements} selected={topic} onSelect={setTopic}>
                        </SelectWithDropdown>
                    </div>

                    <div className="flex flex-col gap-[0.6cqw]">
                        <p className="select-none font-default font-semibold text-addLesson-small text-hint">
                            {t("Import.Generate.CardsCountLabel")}
                        </p>
                        <div className="flex items-center h-[4cqw] rounded-[0.8cqw] border border-hint/25 bg-primary overflow-hidden">
                            <button
                                type="button"
                                disabled={isLoading || cardsCount <= MIN_CARDS}
                                onClick={() => adjustCardsCount(-CARDS_STEP)}
                                className="flex items-center justify-center w-[3.2cqw] h-full text-hint text-addLesson-default
                                hover:text-accent hover:bg-accent/5 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-hint"
                            >
                                −
                            </button>
                            <input
                                type="number"
                                min={MIN_CARDS}
                                max={MAX_CARDS}
                                value={cardsCount}
                                disabled={isLoading}
                                onChange={(e) => {
                                    const value = Number(e.target.value);
                                    if (Number.isNaN(value)) return;
                                    setCardsCount(Math.min(MAX_CARDS, Math.max(MIN_CARDS, value)));
                                }}
                                className="w-[3.4cqw] h-full text-center font-default font-semibold text-addLesson-default
                                text-text bg-transparent outline-none border-x border-hint/15
                                [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <button
                                type="button"
                                disabled={isLoading || cardsCount >= MAX_CARDS}
                                onClick={() => adjustCardsCount(CARDS_STEP)}
                                className="flex items-center justify-center w-[3.2cqw] h-full text-hint text-addLesson-default
                                hover:text-accent hover:bg-accent/5 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-hint"
                            >
                                +
                            </button>
                        </div>
                    </div>
                </div>

                {topic == "Language" &&
                    <div className="flex flex-row gap-[1.7cqw] pt-[0.3cqw] border-t border-hint/15">
                        <SelectWithDropdown className="w-auto! h-[4cqw]! text-addLesson-default! mt-[1.2cqw]" type="outline"
                            buttonClassName="rounded-[0.8cqw]! px-[1.2cqw]! gap-[1cqw]! bg-primary!"
                            dropdownClassName="!z-105"
                            searchString={termLanguageCodeSearch} setSearchString={setTermLanguageCodeSearch}
                            maxVisibleItems={3} items={languageCodes} selected={termLanguageCode} onSelect={setTermLanguageCode}
                            translatePath="LanguageCode" >
                            <p className="text-hint mr-[0.5cqw]">{t("AddLesson.LessonSettings.From")}:</p>
                        </SelectWithDropdown>
                        <SelectWithDropdown className="w-auto! h-[4cqw]! text-addLesson-default! mt-[1.2cqw]" type="outline"
                            buttonClassName="rounded-[0.8cqw]! px-[1.2cqw]! gap-[1cqw]! bg-primary!"
                            dropdownClassName="!left-auto !right-0 !z-105"
                            searchString={definitionLanguageCodeSearch} setSearchString={setDefinitionLanguageCodeSearch}
                            maxVisibleItems={3} items={languageCodes} selected={definitionLanguageCode}
                            onSelect={setDefinitionLanguageCode} translatePath="LanguageCode">
                            <p className="text-hint mr-[0.5cqw]">{t("AddLesson.LessonSettings.To")}:</p>
                        </SelectWithDropdown>
                    </div>}
            </div>

            {isLoading && (
                <div className="flex items-center gap-[0.8cqw] rounded-[0.8cqw] bg-accent/5 px-[1cqw] py-[0.8cqw]">
                    <Spinner className="w-[1.4cqw] h-[1.4cqw] text-accent" />
                    <p className="select-none font-default font-medium text-addLesson-small text-accent">
                        {t("Import.Generate.LoadingHint")}
                    </p>
                </div>
            )}

            {error && !isLoading && (
                <p className="select-none font-default font-medium text-addLesson-small text-error">
                    {error}
                </p>
            )}

            <div className="flex justify-end gap-[1cqw]">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isLoading}
                    className="select-none rounded-[0.8cqw] px-[1.4cqw] py-[0.7cqw]
                    font-default font-semibold text-addLesson-small text-hint
                    border border-hint/30 hover:bg-hint/10 transition-colors disabled:opacity-50"
                >
                    {t("Import.Text.Cancel")}
                </button>
                <button
                    type="button"
                    onClick={runGenerate}
                    disabled={!canGenerate}
                    className="flex items-center gap-[0.7cqw] select-none rounded-[0.8cqw] px-[1.6cqw] py-[0.7cqw]
                    font-default font-semibold text-addLesson-small text-white
                    bg-gradient-to-r from-accent to-accent/80 hover:opacity-90 shadow-[0_0.3cqw_1cqw_rgba(43,61,255,0.25)]
                    transition-opacity disabled:opacity-40 disabled:shadow-none"
                >
                    {isLoading && <Spinner className="w-[1.2cqw] h-[1.2cqw] text-white" />}
                    {isLoading ? t("Import.Generate.Generating") : t("Import.Generate.Generate")}
                </button>
            </div>
        </div>
    );
}