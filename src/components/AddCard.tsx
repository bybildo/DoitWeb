import type { CardInBuilder } from "@app-types/types";
import { memo, useCallback, useLayoutEffect } from "react";
import TextAreaDefault from "./ui/TextAreaDefault";
import MoveIcon from "./icons/move";
import TrashIcon from "./icons/trash";
import { t } from "i18next";
import { MAX_LETTER_IN_CARD_LENGTH } from "@constants/length";

type Props = {
    hasError?: boolean;
    index: number;
    cardsLength: number;
    card: CardInBuilder;
    updateCard: (id: string, key: keyof CardInBuilder, value: string) => void;
    deleteCard: (idToDelete: string) => void;

    setTermRef: (id: string, el: HTMLTextAreaElement | null) => void;
    setDefRef: (id: string, el: HTMLTextAreaElement | null) => void;
    syncHeights: (id: string) => void;
    focusNext: (index: number, direction: "up" | "down" | "left" | "right" | "next" | "addNext") => void;
    onTermBlur: (id: string) => Promise<void>;
}

const textAreaStyle = `shadow-none! border-0! border-hint border-b-[0.13cqw]! rounded-none! w-full text-addLesson-default! 
    -translate-y-[0.6cqw]! outline-none! focus-within:border-text/80 transition-colors duration-200! resize-none!`;

const AddCard = memo(({ index, hasError = false, cardsLength, card, onTermBlur, updateCard, deleteCard, setTermRef, setDefRef, syncHeights, focusNext }: Props) => {
    useLayoutEffect(() => {
        syncHeights(card.id);
    }, [card.term, card.definition, syncHeights, card.id]);

    useLayoutEffect(() => {
        const handler = () => syncHeights(card.id);
        window.addEventListener("resize", handler);
        return () => window.removeEventListener("resize", handler);
    }, [syncHeights, card.id]);

    const handleTranslate = useCallback(() => {
        if (!card.hint) return;

        updateCard(card.id, "definition", card.hint);
        updateCard(card.id, "hint", "");
    }, [card.id, card.hint, updateCard]);

    const onKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLTextAreaElement>, field: "term" | "definition") => {
            if (e.key === "Tab") {
                e.preventDefault();
                if (!card.hint && field === "definition")
                    handleTranslate();
                else
                    focusNext(index, "next");
                return;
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
        [focusNext, index, handleTranslate]
    );

    const handleDelete = useCallback(() => {
        deleteCard(card.id);
    }, [card.id, deleteCard]);


    return (
        <div className={`relative flex flex-col w-full py-[4.4cqw] bg-primary transition-[box-shadow,colors] 
            ${hasError ? "shadow-error/50 focus-within:shadow-error/75 " : "focus-within:shadow-default/25"}
            duration-300 shadow-default rounded-[2cqw]!`}>
            {card.position != "End" && cardsLength != 1 && <div className="flex flex-row justify-between absolute w-full top-0">
                <div className="flex flex-row z-2 bg-accent/5 gap-[0.8cqw] text-accent items-center h-[3.9cqw] 
                        rounded-[0.8cqw, 0.8cqw, 0, 0] px-[2.2cqw] border-b-[0.2cqw] border-r-[0.2cqw] border-accent/15
                        rounded-tl-[2cqw] rounded-br-[1.5cqw]">
                    <MoveIcon className="w-auto h-[1.4cqw]" />
                    <p className="text-addLesson-small font-semibold select-none">{index + 1}</p>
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
                        <TextAreaDefault
                            ref={(el) => setTermRef(card.id, el)}
                            className={textAreaStyle}
                            leading="2.4cqw"
                            value={card.term}
                            paddingV="0.2cqw"
                            onChange={(value) => updateCard(card.id, 'term', value)}
                            placeholder={t("AddLesson.Card.TermPlaceholder")}
                            onKeyDown={(e) => onKeyDown(e, "term")}
                            onBlur={() => onTermBlur(card.id)} />
                        <p className={`select-none absolute text-error text-addLesson-default w-full text-end transition-[opacity,colors] duration-100
                        ${(card.term?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH - 50 ? "opacity-100" : "opacity-0"}
                        ${(card.term?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH ? "text-error font-medium animate-shake" : "text-hint"}`}>
                            {card.term?.length}/{MAX_LETTER_IN_CARD_LENGTH}</p>
                    </div>
                    <div className="relative w-[40%]!">
                        <TextAreaDefault
                            ref={(el) => setDefRef(card.id, el)}
                            className={textAreaStyle}
                            leading="2.4cqw"
                            paddingV="0.3cqw"
                            value={card.definition}
                            onChange={(value) => updateCard(card.id, 'definition', value)}
                            placeholder={t("AddLesson.Card.DefinitionPlaceholder")}
                            onKeyDown={(e) => onKeyDown(e, "definition")} />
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
                    </div>
                </div>
            </div>
        </div>
    )
});

export default AddCard;