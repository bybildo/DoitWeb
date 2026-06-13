import type { CardInBuilder } from "@app-types/CardInBuilder";
import { memo, useCallback, useLayoutEffect } from "react";
import TextAreaDefault from "./ui/TextAreaDefault";
import MoveIcon from "./icons/move";
import TrashIcon from "./icons/trash";
import { t } from "i18next";
import { MAX_LETTER_IN_CARD_LENGTH } from "@constants/length";

type props = {
    hasError?: boolean;
    index: number;
    cardsLength: number;
    card: CardInBuilder;
    updateCard: (id: string, key: keyof CardInBuilder, value: string) => void;
    deleteCard: (idToDelete: string) => void;

    setTermRef: (index: number, el: HTMLTextAreaElement | null) => void;
    setDefRef: (index: number, el: HTMLTextAreaElement | null) => void;
    syncHeights: (index: number) => void;
    focusNext: (index: number, direction: "up" | "down" | "left" | "right" | "next" | "addNext") => void;
}

const textAreaStyle = `shadow-none! border-0! border-hint border-b-[0.13cqw]! rounded-none! w-full text-addLesson-default! 
    -translate-y-[0.6cqw]! outline-none! focus-within:border-text/80 transition-colors duration-200! resize-none!`;

const AddCard = memo(({ index, hasError = false, cardsLength, card, updateCard, deleteCard, setTermRef, setDefRef, syncHeights, focusNext }: props) => {

    useLayoutEffect(() => {
        syncHeights(index);
    }, [card.term, card.definition, syncHeights, index]);

    useLayoutEffect(() => {
        const handler = () => syncHeights(index);
        window.addEventListener("resize", handler);
        return () => window.removeEventListener("resize", handler);
    }, [syncHeights, index]);

    const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.altKey || e.key === "Tab") {
            e.preventDefault();
        }

        if (e.altKey || e.ctrlKey || e.metaKey) {
            if (e.key === "ArrowUp") focusNext(index, "up");
            if (e.key === "ArrowDown") focusNext(index, "down");
            if (e.key === "ArrowLeft") focusNext(index, "left");
            if (e.key === "ArrowRight") focusNext(index, "right");

            if (e.key === "Tab" || e.key === "Enter") {
                e.preventDefault();
                focusNext(index, "addNext");
            }
        } else if (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey)) {
            e.preventDefault();
            focusNext(index, "next");
        }
    }, [focusNext, index]);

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
                            ref={(el) => setTermRef(index, el)}
                            className={textAreaStyle}
                            leading="2.4cqw"
                            value={card.term}
                            paddingV="0.2cqw"
                            onChange={(value) => updateCard(card.id, 'term', value)}
                            placeholder={t("AddLesson.Card.TermPlaceholder")}
                            onKeyDown={onKeyDown} />
                        <p className={`select-none absolute text-error text-addLesson-default w-full text-end transition-[opacity,colors] duration-100
                        ${(card.term?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH - 50 ? "opacity-100" : "opacity-0"}
                        ${(card.term?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH ? "text-error font-medium animate-shake" : "text-hint"}`}>
                            {card.term?.length}/{MAX_LETTER_IN_CARD_LENGTH}</p>
                    </div>
                    <div className="relative w-[40%]!">
                        <TextAreaDefault
                            ref={(el) => setDefRef(index, el)}
                            className={textAreaStyle}
                            leading="2.4cqw"
                            paddingV="0.3cqw"
                            value={card.definition}
                            onChange={(value) => updateCard(card.id, 'definition', value)}
                            placeholder={t("AddLesson.Card.DefinitionPlaceholder")}
                            onKeyDown={onKeyDown} />
                        <p className={`select-none absolute text-error text-addLesson-default w-full text-end transition-[opacity,colors] duration-100
                        ${(card.definition?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH - 50 ? "opacity-100" : "opacity-0"}
                        ${(card.definition?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH ? "text-error font-medium animate-shake" : "text-hint"}`}>
                            {card.definition?.length}/{MAX_LETTER_IN_CARD_LENGTH}</p>
                    </div>
                </div>
            </div>
        </div>
    )
});

export default AddCard;