import type { CardInBuilder } from "@app-types/CardInBuilder";
import AddCard from "./AddCard"
import { useCallback, useRef } from "react";
import { useAddLessonBuild } from "@contexts/AddLessonContext";

type props = {
    cards: CardInBuilder[];
    updateCard: (index: number, key: keyof CardInBuilder, value: string) => void;
    deleteCard: (idToDelete: string) => void;
    addCard: () => void;
}

export default function AddCardsList({ cards, updateCard, deleteCard, addCard }: props) {
    const { errors } = useAddLessonBuild();
    const termRefs = useRef<(HTMLTextAreaElement | null)[]>([]);
    const defRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

    const setTermRef = useCallback((index: number, el: HTMLTextAreaElement | null) => {
        termRefs.current[index] = el;
    }, []);

    const setDefRef = useCallback((index: number, el: HTMLTextAreaElement | null) => {
        defRefs.current[index] = el;
    }, []);

    const syncHeights = useCallback((index: number) => {
        const term = termRefs.current[index];
        const def = defRefs.current[index];

        if (!term || !def) return;

        term.style.height = "0px";
        def.style.height = "0px";

        const maxHeight = Math.max(term.scrollHeight, def.scrollHeight);

        term.style.height = `${maxHeight}px`;
        def.style.height = `${maxHeight}px`;
    }, []);

    const focusNext = useCallback((index: number, direction: "up" | "down" | "left" | "right" | "next" | "addNext") => {
        switch (direction) {
            case "up":
                if (termRefs.current[index] === document.activeElement)
                    termRefs.current[index - 1]?.focus();
                else
                    defRefs.current[index - 1]?.focus();
                break;
            case "down":
                if (termRefs.current[index] === document.activeElement)
                    termRefs.current[index + 1]?.focus();
                else
                    defRefs.current[index + 1]?.focus();
                break;
            case "left":
                if (termRefs.current[index] === document.activeElement)
                    defRefs.current[index - 1]?.focus();
                else
                    termRefs.current[index]?.focus();
                break;
            case "right":
            case "addNext":
            case "next":
                if (termRefs.current[index] === document.activeElement) {
                    defRefs.current[index]?.focus();
                } else {
                    if (direction === "addNext" && index === cards.length - 1) {
                        addCard();
                    }
                    setTimeout(() => {
                        termRefs.current[index + 1]?.focus();
                    }, 0);
                }
                break;
        }
    }, [addCard, cards.length]);

    return (
        <div className="flex flex-col gap-[2.5cqw]">
            {cards.map((card, index) => (
                <AddCard
                    className={errors?.problemCards?.cardIds?.includes(card.id) ?
                        "shadow-error/50 focus-within:shadow-error/75 " : "focus-within:shadow-default/25"}
                    key={card.id}
                    index={index}
                    cardsLength={cards.length}
                    card={card}
                    updateCard={updateCard}
                    deleteCard={deleteCard}
                    setTermRef={setTermRef}
                    setDefRef={setDefRef}
                    syncHeights={syncHeights}
                    focusNext={focusNext}
                />
            ))}
        </div>
    )
}