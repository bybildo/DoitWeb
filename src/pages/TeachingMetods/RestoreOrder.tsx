import { TeachingMethodsType } from "@api/dtos";
import { useLearningManager } from "@hooks/useLearningManager";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import CardContentRenderer from "@components/CardContentRenderer";

const MIN_WORD_COUNT = 4;
const CORRECT_ANIM_MS = 900;
const WRONG_ANIM_MS = 500;

type WordItem = { id: string; text: string };

function splitIntoWords(sentence: string): string[] {
    const matches = sentence.trim().match(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|`[^`]+?`|\S+/g);
    return matches ?? [];
}

function shuffle<T>(arr: T[]): T[] {
    const result = [...arr];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

function normalizeWord(word: string): string {
    return word.trim().toLowerCase();
}

export default function RestoreOrder() {
    const { t } = useTranslation();
    const { card, nextCard, sumbitResult, type } = useLearningManager({ methodType: TeachingMethodsType.RestoreOrder });

    const startTimeRef = useRef(Date.now());

    const [items, setItems] = useState<WordItem[]>([]);
    const [correctOrder, setCorrectOrder] = useState<string[]>([]);
    const [isLocked, setIsLocked] = useState(false);
    const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");

    useEffect(() => {
        if (!card) return;

        const definition = card.definition?.trim() ?? "";

        const words = splitIntoWords(definition);
        const wordsCount = card.definitionWordCount ?? words.length;

        if (wordsCount < MIN_WORD_COUNT) {
            nextCard();
            return;
        }

        const shuffled = shuffle(words).map((text, i) => ({
            id: `${card.id}-${i}-${text}`,
            text
        }));

        setItems(shuffled);
        setCorrectOrder(words);
        setIsLocked(false);
        setStatus("idle");
        startTimeRef.current = Date.now();

    }, [card, type]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
    );

    const itemIds = useMemo(() => items.map(i => i.id), [items]);

    const handleDragEnd = (event: DragEndEvent) => {
        if (isLocked) return;

        const { active, over } = event;
        if (!over || active.id === over.id) return;

        setItems(prev => {
            const oldIndex = prev.findIndex(i => i.id === active.id);
            const newIndex = prev.findIndex(i => i.id === over.id);
            if (oldIndex === -1 || newIndex === -1) return prev;
            return arrayMove(prev, oldIndex, newIndex);
        });
    };

    const handleCheck = async () => {
        if (isLocked || items.length === 0) return;
        setIsLocked(true);

        const userOrder = items.map(i => normalizeWord(i.text));
        const expectedOrder = correctOrder.map(normalizeWord);
        const isCorrect = userOrder.length === expectedOrder.length &&
            userOrder.every((w, i) => w === expectedOrder[i]);

        const durationMs = Date.now() - startTimeRef.current;
        const userAnswer = items.map(i => i.text).join(" ");

        const serverCorrect = await sumbitResult(isCorrect, durationMs, 0, userAnswer);

        if (serverCorrect) {
            setStatus("correct");
            setTimeout(nextCard, CORRECT_ANIM_MS);
        } else {
            setStatus("wrong");
            setItems(correctOrder.map((text, i) => ({ id: `correct-${i}-${text}`, text })));
            setTimeout(nextCard, WRONG_ANIM_MS + 900);
        }
    };

    if (!card) return <div className="flex h-full w-full items-center justify-center">Loading...</div>;

    return (
        <div className="flex h-full min-h-screen w-full flex-col items-center justify-center gap-[4vh] px-4">
            <div className="flex w-full max-w-[900px] flex-col items-center justify-center gap-[2vh] text-center">
                {card.termImageUrl && (
                    <img
                        src={card.termImageUrl}
                        alt="Term"
                        className="max-h-[14vh] max-w-full rounded-[1.5vh] object-contain shadow-sm pointer-events-none select-none"
                    />
                )}
                {card.term && (
                    <p className="text-center text-[4.5vh] font-medium leading-tight break-words text-text select-none">
                        {card.term}
                    </p>
                )}
            </div>

            <div className="flex w-full max-w-[900px] flex-col items-center justify-center gap-[3vh]">
                <div
                    className={`flex w-full flex-wrap items-center justify-center content-center gap-[1.2vh] rounded-[1.5vh]
                    px-6 py-5 min-h-[12vh] transition-colors duration-300
                    ${status === "correct" ? "border-[0.2vh] border-green-400 bg-green-50/80" :
                            status === "wrong" ? "border-[0.2vh] border-red-300 bg-red-50/80" : ""}`}
                >
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext items={itemIds} strategy={rectSortingStrategy}>
                            {items.map((item) => (
                                <SortableWord key={item.id} item={item} disabled={isLocked} />
                            ))}
                        </SortableContext>
                    </DndContext>
                </div>

                {status === "wrong" && (
                    <p className="text-center text-[1.8vh] font-medium text-red-500 select-none animate-fade-in">
                        {t("TeachingMethod.RestoreOrder.CorrectOrderShown")}
                    </p>
                )}

                <button
                    onClick={handleCheck}
                    disabled={isLocked || items.length === 0}
                    className="rounded-[1vh] bg-accent px-[4vw] py-[1.5vh] text-[2vh] font-semibold text-white
                    shadow-default transition-all hover:opacity-90 active:scale-95 disabled:opacity-40"
                >
                    {t("TeachingMethod.RestoreOrder.Check")}
                </button>
            </div>
        </div>
    );
}

type SortableWordProps = {
    item: WordItem;
    disabled: boolean;
};

function SortableWord({ item, disabled }: SortableWordProps) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: item.id,
        disabled,
    });

    const style: React.CSSProperties = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        zIndex: isDragging ? 20 : undefined,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`inline-flex items-center justify-center select-none rounded-[0.8vh] bg-primary px-[1.5vw] py-[1.2vh] text-[2.2vh] font-medium
            text-text shadow-default border border-hint/10 transition-shadow duration-150 touch-none
            ${disabled ? "cursor-default" : "cursor-grab active:cursor-grabbing hover:border-accent/40"}
            ${isDragging ? "shadow-lg" : ""}`}
        >
            <CardContentRenderer
                text={item.text}
                className="text-[2.2vh]! font-medium leading-normal!"
            />
        </div>
    );
}