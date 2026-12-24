import type { CardInBuilder } from "@app-types/types";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import TextAreaDefault from "./ui/TextAreaDefault";
import MoveIcon from "./icons/move";
import TrashIcon from "./icons/trash";
import CloseIcon from "./icons/close";
import { t } from "i18next";
import { MAX_LETTER_IN_CARD_LENGTH } from "@constants/length";
import { getImageSrc, isValidImageUrl } from "@utils/imageUtils";
import ImageIcon from "./icons/image";
import CardContentRenderer from "./CardContentRenderer";
import { AudioControl } from "./MicroControl";
import { AudioPreview } from "./AudioPreview";

type Props = {
    canHaveAudio?: boolean;
    hasError?: boolean;
    index: number;
    cardsLength: number;
    card: CardInBuilder;
    updateCard: (id: string, key: keyof CardInBuilder, value: string) => void;
    deleteCard: (idToDelete: string) => void;
    setCardImage: (id: string, field: "term" | "definition", file: File | string | null) => void;
    setCardAudio: (id: string, field: "term" | "definition", file: File | null) => void;
    moveCard: (id: string, newIndex: number) => void;

    setTermRef: (id: string, el: HTMLTextAreaElement | null) => void;
    setDefRef: (id: string, el: HTMLTextAreaElement | null) => void;
    syncHeights: (id: string) => void;
    focusNext: (index: number, direction: "up" | "down" | "left" | "right" | "next" | "addNext") => void;
    onTermBlur: (id: string) => Promise<void>;

    // Приходять від SortableCard-обгортки; самі по собі не тригерять зайвий ре-рендер,
    // бо dnd-kit-нестабільність ізольована в обгортці, а не тут
    dragHandleProps?: { attributes: Record<string, any>; listeners: Record<string, any> | undefined };
    setNodeRef?: (el: HTMLElement | null) => void;
    dragStyle?: React.CSSProperties;
}

const textAreaStyle = `shadow-none! border-0! border-hint border-b-[0.13cqw]! rounded-none! w-full text-addLesson-default! 
    -translate-y-[0.6cqw]! outline-none! focus-within:border-text/80 transition-colors duration-200! resize-none!`;

const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

const AddCard = memo(({ setCardAudio, canHaveAudio, index, hasError = false, cardsLength, card, onTermBlur, updateCard, deleteCard, setCardImage, moveCard, setTermRef, setDefRef, syncHeights, focusNext, dragHandleProps, setNodeRef, dragStyle }: Props) => {
    useLayoutEffect(() => {
        syncHeights(card.id);
    }, [card.term, card.definition, syncHeights, card.id]);

    useLayoutEffect(() => {
        const handler = () => syncHeights(card.id);
        window.addEventListener("resize", handler);
        return () => window.removeEventListener("resize", handler);
    }, [syncHeights, card.id]);

    const [isEditingIndex, setIsEditingIndex] = useState(false);
    const [indexInput, setIndexInput] = useState(String(index + 1));

    useEffect(() => {
        if (!isEditingIndex) setIndexInput(String(index + 1));
    }, [index, isEditingIndex]);

    const handleIndexSubmit = useCallback(() => {
        const parsed = parseInt(indexInput, 10);
        if (!Number.isNaN(parsed)) {
            moveCard(card.id, parsed - 1);
        } else {
            setIndexInput(String(index + 1));
        }
        setIsEditingIndex(false);
    }, [indexInput, moveCard, card.id, index]);

    const handleIndexKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleIndexSubmit();
        }
        if (e.key === "Escape") {
            setIndexInput(String(index + 1));
            setIsEditingIndex(false);
        }
    }, [handleIndexSubmit, index]);

    const handleTranslate = useCallback(() => {
        if (!card.hint) return;

        updateCard(card.id, "definition", card.hint);
        updateCard(card.id, "hint", "");
    }, [card.id, card.hint, updateCard]);

    const handleTermAudioChange = useCallback(
        (file: File | null) => setCardAudio(card.id, "term", file),
        [card.id, setCardAudio]
    );

    const handleDefAudioChange = useCallback(
        (file: File | null) => setCardAudio(card.id, "definition", file),
        [card.id, setCardAudio]
    );

    const handleRemoveTermAudio = useCallback(() => setCardAudio(card.id, "term", null), [card.id, setCardAudio]);
    const handleRemoveDefAudio = useCallback(() => setCardAudio(card.id, "definition", null), [card.id, setCardAudio]);

    const handlePaste = useCallback(
        async (e: React.ClipboardEvent<HTMLTextAreaElement>, field: "term" | "definition") => {
            const items = e.clipboardData?.items;
            if (!items) return;

            for (const item of items) {
                if (ALLOWED_IMAGE_TYPES.includes(item.type)) {
                    const file = item.getAsFile();
                    if (file) {
                        e.preventDefault();
                        setCardImage(card.id, field, file);
                        return;
                    }
                }
            }

            const pastedText = e.clipboardData.getData("text").trim();
            if (!pastedText.startsWith("http://") && !pastedText.startsWith("https://")) return;

            const textarea = e.currentTarget;
            const isImage = await isValidImageUrl(pastedText);

            if (isImage) {
                if (textarea.value.trim() === pastedText) {
                    updateCard(card.id, field, "");
                }
                setCardImage(card.id, field, pastedText);
            }
        },
        [card.id, setCardImage, updateCard]
    );

    const onKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLTextAreaElement>, field: "term" | "definition") => {
            if (e.key === "Tab") {
                e.preventDefault();
                if (card.hint && field === "definition")
                    handleTranslate();
                else
                    focusNext(index, "next");
                return;
            }

            if (e.ctrlKey || e.metaKey) {
                const textarea = e.currentTarget;
                const currentValue = card[field] ?? "";
                const setValue = (val: string) => updateCard(card.id, field, val);

                switch (e.code) {
                    case "KeyB":
                        e.preventDefault();
                        applyMarkdownFormat(textarea, currentValue, "**", "**", "bold", setValue);
                        return;
                    case "KeyI":
                        e.preventDefault();
                        applyMarkdownFormat(textarea, currentValue, "*", "*", "italic", setValue);
                        return;
                    case "KeyE":
                        e.preventDefault();
                        applyMarkdownFormat(textarea, currentValue, "`", "`", "code", setValue);
                        return;
                    case "KeyM":
                        e.preventDefault();
                        applyMarkdownFormat(textarea, currentValue, "$$\n", "\n$$", "x^2", setValue);
                        return;
                }
            }

            if (e.altKey || e.ctrlKey || e.metaKey) {
                if (e.key === "ArrowUp") focusNext(index, "up");
                if (e.key === "ArrowDown") focusNext(index, "down");
                if (e.key === "ArrowLeft") focusNext(index, "left");
                if (e.key === "ArrowRight") focusNext(index, "right");

                if (e.key === "Enter") {
                    e.preventDefault();
                    focusNext(index, "addNext");
                }
            } else if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                focusNext(index, "next");
            }
        },
        [focusNext, index, handleTranslate, card, updateCard]
    );

    const handleDelete = useCallback(() => {
        deleteCard(card.id);
    }, [card.id, deleteCard]);

    const handleRemoveImage = useCallback(
        (field: "term" | "definition") => {
            setCardImage(card.id, field, null);
        },
        [card.id, setCardImage]
    );

    const handleFilePicked = useCallback(
        (field: "term" | "definition", file: File | null) => {
            if (!file) return;
            if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return;
            setCardImage(card.id, field, file);
        },
        [card.id, setCardImage]
    );

    return (
        <div
            ref={setNodeRef}
            style={dragStyle}
            className={`relative flex flex-col w-full py-[4.4cqw] bg-primary transition-[box-shadow,colors] 
            ${hasError ? "shadow-error/50 focus-within:shadow-error/75 " : "focus-within:shadow-default/25"}
            duration-300 shadow-default rounded-[2cqw]!`}>
            {card.position != "End" && cardsLength != 1 && <div className="flex flex-row justify-between absolute w-full top-0">
                <div className="flex flex-row z-2 bg-accent/5 gap-[0.8cqw] text-accent items-center h-[3.9cqw] 
                        rounded-[0.8cqw, 0.8cqw, 0, 0] px-[2.2cqw] border-b-[0.2cqw] border-r-[0.2cqw] border-accent/15
                        rounded-tl-[2cqw] rounded-br-[1.5cqw]">
                    <span
                        {...dragHandleProps?.attributes}
                        {...dragHandleProps?.listeners}
                        className="flex items-center cursor-grab active:cursor-grabbing touch-none"
                    >
                        <MoveIcon className="w-auto h-[1.4cqw]" />
                    </span>
                    {isEditingIndex ? (
                        <input
                            type="number"
                            autoFocus
                            value={indexInput}
                            min={1}
                            max={cardsLength}
                            onChange={(e) => setIndexInput(e.target.value)}
                            onBlur={handleIndexSubmit}
                            onKeyDown={handleIndexKeyDown}
                            onClick={(e) => e.stopPropagation()}
                            className="w-[2.4cqw] bg-transparent outline-none text-addLesson-small font-semibold
                            text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none
                            [&::-webkit-inner-spin-button]:appearance-none"
                        />
                    ) : (
                        <p
                            className="text-addLesson-small font-semibold select-none cursor-text"
                            onClick={(e) => { e.stopPropagation(); setIsEditingIndex(true); }}
                        >
                            {index + 1}
                        </p>
                    )}
                </div>
                <div className="flex flex-row z-2 bg-accent/5 gap-[0.8cqw] text-accent items-center h-[3.9cqw] 
                        rounded-[0.8cqw, 0.8cqw, 0, 0] px-[2.2cqw] border-l-[0.2cqw] border-b-[0.2cqw] border-accent/15
                        rounded-tr-[2cqw] rounded-bl-[1.5cqw]" onClick={handleDelete}>
                    <TrashIcon className="overflow-visible w-auto h-[1.7cqw]" />
                </div>
            </div>}
            <div className="flex flex-col justify-center">
                <div className="flex flex-row justify-evenly">
                    <div className="relative w-[40%]!">
                        <TextAreaFieldWithImage
                            canHaveAudio={canHaveAudio}
                            audio={card.termAudio}
                            onAudioChange={handleTermAudioChange}
                            fieldRefSetter={(el) => setTermRef(card.id, el)}
                            value={card.term!}
                            placeholder={t("AddLesson.Card.TermPlaceholder")}
                            onChange={(value) => updateCard(card.id, 'term', value)}
                            onKeyDown={(e) => onKeyDown(e, "term")}
                            onPaste={(e) => handlePaste(e, "term")}
                            onBlur={() => onTermBlur(card.id)}
                            onFilePicked={(file) => handleFilePicked("term", file)}
                            hasImage={!!card.termImage}
                        />
                        <p className={`select-none absolute text-error text-addLesson-default w-full text-end transition-[opacity,colors] duration-100
                        ${(card.term?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH - 50 ? "opacity-100" : "opacity-0"}
                        ${(card.term?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH ? "text-error font-medium animate-shake" : "text-hint"}`}>
                            {card.term?.length}/{MAX_LETTER_IN_CARD_LENGTH}</p>

                        <AudioPreview audio={card.termAudio} onRemove={handleRemoveTermAudio} />
                        <ImagePreview image={card.termImage} onRemove={() => handleRemoveImage("term")} />
                    </div>
                    <div className="relative w-[40%]!">
                        <TextAreaFieldWithImage
                            canHaveAudio={canHaveAudio}
                            audio={card.definitionAudio}
                            onAudioChange={handleDefAudioChange}
                            fieldRefSetter={(el) => setDefRef(card.id, el)}
                            value={card.definition!}
                            placeholder={t("AddLesson.Card.DefinitionPlaceholder")}
                            onChange={(value) => updateCard(card.id, 'definition', value)}
                            onKeyDown={(e) => onKeyDown(e, "definition")}
                            onPaste={(e) => handlePaste(e, "definition")}
                            onFilePicked={(file) => handleFilePicked("definition", file)}
                            hasImage={!!card.definitionImage}
                        />
                        <p className={`select-none absolute text-error text-addLesson-default w-full text-end transition-[opacity,colors] duration-100
                        ${(card.definition?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH - 50 ? "opacity-100" : "opacity-0"}
                        ${(card.definition?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH ? "text-error font-medium animate-shake" : "text-hint"}`}>
                            {card.definition?.length}/{MAX_LETTER_IN_CARD_LENGTH}</p>


                        <div onClick={handleTranslate} className={`overflow-hidden transition-all duration-300 ease-in-out cursor-pointer
                                     ${card.hint ? "max-h-[8cqw] opacity-100 mt-[0.5cqw]" : "max-h-0 opacity-0 mt-0"}`}>
                            <div className="flex flex-row items-center justify-between gap-[0.8cqw] px-[1cqw] py-[0.5cqw] rounded-[0.8cqw] bg-accent/10 border border-accent/20">
                                <p className="text-accent text-addLesson-small font-medium select-none truncate">
                                    {card.hint}
                                </p>
                                <div className="flex items-center justify-center gap-[0.3cqw] bg-primary rounded-[0.4cqw] 
                                px-[0.6cqw] py-[0.2cqw] border border-accent/30">
                                    <p className="text-accent text-[0.8cqw] font-bold tracking-wider select-none uppercase">Tab</p>
                                </div>
                            </div>
                        </div>

                        <AudioPreview audio={card.definitionAudio} onRemove={handleRemoveDefAudio} />
                        <ImagePreview image={card.definitionImage} onRemove={() => handleRemoveImage("definition")} />
                    </div>
                </div>
            </div>
        </div>
    )
});

type TextAreaFieldWithImageProps = {
    canHaveAudio?: boolean;
    audio?: File | string | null;
    onAudioChange: (file: File | null) => void;
    fieldRefSetter: (el: HTMLTextAreaElement | null) => void;
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
    onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
    onPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
    onBlur?: () => void;
    onFilePicked: (file: File | null) => void;
    hasImage: boolean;
};

const HAS_MARKDOWN_REGEX = /(\*\*.*?\*\*|\*[^*]+?\*|`[^`]+?`|\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/;

function TextAreaFieldWithImage({
    canHaveAudio,
    audio,
    onAudioChange,
    fieldRefSetter,
    value,
    placeholder,
    onChange,
    onKeyDown,
    onPaste,
    onBlur,
    onFilePicked,
    hasImage,
}: TextAreaFieldWithImageProps) {
    const [isAudioActive, setIsAudioActive] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const dragCounterRef = useRef(0);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const localTextareaRef = useRef<HTMLTextAreaElement | null>(null);

    const setCombinedRef = useCallback(
        (el: HTMLTextAreaElement | null) => {
            localTextareaRef.current = el;
            fieldRefSetter(el);
        },
        [fieldRefSetter]
    );

    const handleFormat = (prefix: string, suffix: string, fallbackText: string) => {
        applyMarkdownFormat(localTextareaRef.current, value, prefix, suffix, fallbackText, onChange);
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        if (!e.dataTransfer.types.includes("Files")) return;
        dragCounterRef.current += 1;
        setIsDragOver(true);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        dragCounterRef.current -= 1;
        if (dragCounterRef.current <= 0) {
            dragCounterRef.current = 0;
            setIsDragOver(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        dragCounterRef.current = 0;
        setIsDragOver(false);

        const file = e.dataTransfer.files?.[0];
        if (file) onFilePicked(file);
    };

    const handleGalleryClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        fileInputRef.current?.click();
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        e.target.value = "";
        onFilePicked(file);
    };

    const toolbarBtnClass =
        "px-[0.5cqw] py-[0.2cqw] rounded-[0.4cqw] text-[0.9cqw] font-semibold text-hint hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer select-none";

    return (
        <div
            className="relative group"
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_IMAGE_TYPES.join(",")}
                onChange={handleFileInputChange}
                className="hidden"
            />

            <div
                className={`absolute bottom-full left-0 right-0 z-20 mb-[0.3cqw] flex flex-row items-center gap-[0.2cqw] transition-opacity duration-150 ${isAudioActive || audio
                    ? "opacity-100 pointer-events-auto"
                    : "opacity-100 pointer-events-auto md:opacity-0 md:pointer-events-none md:group-hover:opacity-100 md:group-hover:pointer-events-auto"
                    }`}
            >
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => handleFormat("**", "**", "bold")} className={toolbarBtnClass} title="Bold Ctrl+B">
                    B
                </button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => handleFormat("*", "*", "italic")} className={`${toolbarBtnClass} italic`} title="Italic Ctrl+I">
                    I
                </button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => handleFormat("`", "`", "code")} className={`${toolbarBtnClass} font-mono`} title="Inline code Ctrl+E">
                    {"</>"}
                </button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => handleFormat("$$\n", "\n$$", "x^2")} className={toolbarBtnClass} title="Formula Ctrl+M">
                    ∑
                </button>

                <div className="ml-auto flex items-center gap-[0.3cqw]">
                    {canHaveAudio && (
                        <AudioControl
                            audio={audio}
                            onAudioChange={onAudioChange}
                            onActiveStateChange={setIsAudioActive}
                        />
                    )}
                    {!hasImage && (
                        <button
                            type="button"
                            onClick={handleGalleryClick}
                            className="flex items-center justify-center w-[2cqw] h-[2cqw] rounded-[0.5cqw] text-hint hover:text-accent hover:bg-accent/10 transition-colors"
                            title="Add image"
                        >
                            <ImageIcon className="w-auto h-[1.4cqw]" />
                        </button>
                    )}
                </div>
            </div>

            <TextAreaDefault
                ref={setCombinedRef}
                className={textAreaStyle}
                leading="2.4cqw"
                paddingV="0.2cqw"
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                onKeyDown={onKeyDown}
                onPaste={onPaste}
                onBlur={onBlur}
            />

            {HAS_MARKDOWN_REGEX.test(value) && (
                <div className="mt-[0.5cqw] px-[0.8cqw] py-[0.5cqw] rounded-[0.6cqw] bg-secondary/20 border border-hint/15">
                    <CardContentRenderer text={value} />
                </div>
            )}

            {isDragOver && (
                <div className="absolute -inset-[0.5cqw] z-10 flex items-center justify-center
                rounded-[0.8cqw] border-[1.5px] border-dashed border-accent bg-accent/8 pointer-events-none">
                    <div className="flex flex-col items-center gap-[0.4cqw]">
                        <ImageIcon className="w-[1.8cqw] h-[1.8cqw] text-accent" />
                        <p className="select-none font-default font-semibold text-addLesson-small text-accent">
                            {t("AddLesson.Card.DropImage")}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

function ImagePreview({ image, onRemove }: { image?: File | string | null; onRemove: () => void }) {
    const [src, setSrc] = useState<string | null>(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (!image) {
            setSrc(null);
            return;
        }

        const objectUrl = getImageSrc(image);
        setSrc(objectUrl);

        return () => {
            if (image instanceof File && objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [image]);

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    const handleToggleExpand = () => {
        if (isExpanded) {
            setIsExpanded(false);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        } else {
            setIsExpanded(true);
            timeoutRef.current = setTimeout(() => {
                setIsExpanded(false);
            }, 1500);
        }
    };

    if (!src) return null;

    return (
        <div
            onClick={handleToggleExpand}
            className="relative mt-[0.8cqw] w-full rounded-[0.8cqw] overflow-hidden border border-hint/20 group bg-secondary/20 cursor-pointer transition-all duration-300">
            <img
                src={src}
                alt=""
                className={`w-full transition-all duration-300 ease-in-out ${isExpanded
                    ? "h-auto max-h-[40cqw] object-contain bg-black/5"
                    : "h-[10cqw] object-cover object-center"
                    }`} />

            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove();
                }}
                className={`absolute top-[0.5cqw] right-[0.5cqw] flex items-center justify-center 
                w-[2cqw] h-[2cqw] rounded-full bg-text/60 text-white hover:bg-text/80 transition-opacity backdrop-blur-sm shadow-md
                ${isExpanded ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}            >
                <CloseIcon className="w-[1cqw] h-[1cqw]" />
            </button>
        </div>
    );
}

function applyMarkdownFormat(
    textarea: HTMLTextAreaElement | null,
    value: string,
    prefix: string,
    suffix: string,
    placeholder: string,
    onChange: (val: string) => void
) {
    if (!textarea) return;

    const start = textarea.selectionStart ?? value.length;
    const end = textarea.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    const content = selected || placeholder;
    const inserted = prefix + content + suffix;

    textarea.focus();
    textarea.setSelectionRange(start, end);

    const success = document.execCommand("insertText", false, inserted);

    if (!success) {
        const nextValue = value.slice(0, start) + inserted + value.slice(end);
        onChange(nextValue);
    }

    requestAnimationFrame(() => {
        const cursorStart = start + prefix.length;
        const cursorEnd = cursorStart + content.length;
        textarea.setSelectionRange(cursorStart, cursorEnd);
    });
}

export default AddCard;