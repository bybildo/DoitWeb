import type { CardInBuilder } from "@app-types/types";
import SortableAddCard from "./SortableAddCard"
import { useCallback, useMemo, useRef, useLayoutEffect } from "react";
import { useAddLessonBuild } from "@contexts/AddLessonContext";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent, } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";

const POINTER_ACTIVATION_CONSTRAINT = { activationConstraint: { distance: 5 } };

export default function AddCardsList() {
    const { cards, updateCard, deleteCard, addCard, errors, setErrors, translatePhrase, setCardImage, 
        moveCard, setCardAudio, topic} = useAddLessonBuild();

    const termRefs = useRef<Map<string, HTMLTextAreaElement>>(new Map());
    const defRefs = useRef<Map<string, HTMLTextAreaElement>>(new Map());

    const cardsRef = useRef(cards);
    useLayoutEffect(() => {
        cardsRef.current = cards;
    }, [cards]);

    const errorSet = useMemo(() => {
        return new Set(errors?.problemCards?.cardIds ?? []);
    }, [errors?.problemCards?.cardIds]);

    const setTermRef = useCallback((id: string, el: HTMLTextAreaElement | null) => {
        if (el) termRefs.current.set(id, el);
        else termRefs.current.delete(id);
    }, []);

    const setDefRef = useCallback((id: string, el: HTMLTextAreaElement | null) => {
        if (el) defRefs.current.set(id, el);
        else defRefs.current.delete(id);
    }, []);

    const translatePhraseRef = useRef(translatePhrase);
    useLayoutEffect(() => {
        translatePhraseRef.current = translatePhrase;
    }, [translatePhrase]);

    const syncHeights = useCallback((id: string) => {
        const term = termRefs.current.get(id);
        const def = defRefs.current.get(id);

        if (!term || !def) return;

        term.style.height = "0px";
        def.style.height = "0px";

        const maxHeight = Math.max(term.scrollHeight, def.scrollHeight);

        term.style.height = `${maxHeight}px`;
        def.style.height = `${maxHeight}px`;
    }, []);

    const onTermBlur = useCallback(async (id: string) => {
        await translatePhraseRef.current(id);
    }, []);

    const focusNext = useCallback((index: number, direction: "up" | "down" | "left" | "right" | "next" | "addNext") => {
        const currentId = cardsRef.current[index]?.id;
        const prevId = cardsRef.current[index - 1]?.id;

        const currentTerm = currentId ? termRefs.current.get(currentId) : null;
        const currentDef = currentId ? defRefs.current.get(currentId) : null;

        const prevTerm = prevId ? termRefs.current.get(prevId) : null;
        const prevDef = prevId ? defRefs.current.get(prevId) : null;

        switch (direction) {
            case "up":
                if (currentTerm === document.activeElement) prevTerm?.focus();
                else prevDef?.focus();
                break;
            case "down":
                const nextIdDown = cardsRef.current[index + 1]?.id;
                const nextTermDown = nextIdDown ? termRefs.current.get(nextIdDown) : null;
                const nextDefDown = nextIdDown ? defRefs.current.get(nextIdDown) : null;

                if (currentTerm === document.activeElement) nextTermDown?.focus();
                else nextDefDown?.focus();
                break;
            case "left":
                if (currentTerm === document.activeElement) prevDef?.focus();
                else currentTerm?.focus();
                break;
            case "right":
            case "addNext":
            case "next":
                if (currentTerm === document.activeElement) {
                    currentDef?.focus();
                } else {
                    if (direction === "addNext" && index === cardsRef.current.length - 1) {
                        addCard();
                    }
                    setTimeout(() => {
                        const nextId = cardsRef.current[index + 1]?.id;
                        if (nextId) {
                            termRefs.current.get(nextId)?.focus();
                        }
                    }, 50);
                }
                break;
        }
    }, [addCard]);

    const removeError = useCallback((id: string) => {
        setErrors(prev => {
            if (!prev?.problemCards?.cardIds.includes(id)) return prev;

            return {
                ...prev,
                problemCards: {
                    ...prev.problemCards,
                    cardIds: prev.problemCards.cardIds.filter(cardId => cardId !== id),
                },
            };
        });
    }, [setErrors]);

    const handleUpdateCard = useCallback((id: string, key: keyof CardInBuilder, value: string) => {
        updateCard(id, key, value);
        removeError(id);
    }, [updateCard, removeError]);

    const cardIdsKey = cards.map(c => c.id).join(',');
    const cardIds = useMemo(() => cards.map(c => c.id), [cardIdsKey]);
    const sensors = useSensors(useSensor(PointerSensor, POINTER_ACTIVATION_CONSTRAINT));

    const handleDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const currentCards = cardsRef.current;
        const overIndex = currentCards.findIndex(c => c.id === over.id);
        if (overIndex === -1) return;

        const maxAllowedIndex = currentCards.length > 1 ? currentCards.length - 2 : currentCards.length - 1;
        const clampedIndex = Math.min(overIndex, maxAllowedIndex);

        moveCard(active.id as string, clampedIndex);
    }, [moveCard]);

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
                <div className="flex flex-col gap-[2.5cqw]">
                    {cards.map((card, index) => (
                        <SortableAddCard
                            canHaveAudio={topic == "Language"}
                            key={card.id}
                            hasError={errorSet.has(card.id)}
                            index={index}
                            cardsLength={cards.length}
                            card={card}
                            updateCard={handleUpdateCard}
                            deleteCard={deleteCard}
                            setTermRef={setTermRef}
                            setDefRef={setDefRef}
                            syncHeights={syncHeights}
                            focusNext={focusNext}
                            onTermBlur={onTermBlur}
                            setCardImage={setCardImage}
                            setCardAudio={setCardAudio}
                            moveCard={moveCard}
                        />
                    ))}
                </div>
            </SortableContext>
        </DndContext>
    )
}