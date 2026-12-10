import { TeachingMethodsType } from "@api/dtos";
import { useLearningManager } from "@hooks/useLearningManager";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    DndContext, PointerSensor, TouchSensor, useSensor, useSensors,
    useDraggable, useDroppable, DragOverlay, type DragEndEvent, type DragStartEvent,
} from "@dnd-kit/core";
import CardContentRenderer from "@components/CardContentRenderer";

const MIN_WORD_COUNT = 4;
const CORRECT_ANIM_MS = 900;
const WRONG_ANIM_MS = 500;

type WordPart = { leading: string; core: string; trailing: string };
type Token =
    | { kind: "text"; text: string }
    | { kind: "blank"; index: number; leading: string; trailing: string; correctCore: string };

type PoolWord = { id: string; text: string };
type Blank = { index: number; correctCore: string; filled: PoolWord | null };

function splitWordParts(word: string): WordPart {
    if (/^(\$\$[\s\S]+\$\$|\$[^$\n]+\$|`[^`]+`)$/.test(word)) {
        return { leading: "", core: word, trailing: "" };
    }

    const leadingMatch = word.match(/^[^\p{L}\p{N}]*/u);
    const trailingMatch = word.match(/[^\p{L}\p{N}]*$/u);
    const leading = leadingMatch ? leadingMatch[0] : "";
    const trailing = trailingMatch ? trailingMatch[0] : "";
    const core = word.slice(leading.length, word.length - trailing.length);
    return { leading, core, trailing };
}

function splitIntoWords(sentence: string): string[] {
    const matches = sentence.trim().match(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|`[^`]+?`|\S+/g);
    return matches ?? [];
}

function normalize(word: string): string {
    return word.trim().toLowerCase();
}

function shuffle<T>(arr: T[]): T[] {
    const result = [...arr];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

const CHIP_STYLE = `select-none whitespace-nowrap rounded-[0.8vh] bg-primary px-[1.4vw] py-[1.2vh] text-[2.2vh] font-medium
    text-text shadow-default border border-hint/10 transition-shadow duration-150`;

export default function CompleteSentence() {
    const { t } = useTranslation();
    const { cards, card, nextCard, sumbitResult } = useLearningManager({
        methodType: TeachingMethodsType.CompleteSentence
    });

    const startTimeRef = useRef(Date.now());

    const [tokens, setTokens] = useState<Token[]>([]);
    const [blanks, setBlanks] = useState<Blank[]>([]);
    const [poolItems, setPoolItems] = useState<PoolWord[]>([]);
    const [activeDrag, setActiveDrag] = useState<{ id: string; text: string } | null>(null);
    const [isLocked, setIsLocked] = useState(false);
    const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");

    useEffect(() => {
        if (!card) return;

        const definition = card.definition?.trim() ?? "";
        const words = splitIntoWords(definition);

        if (words.length < MIN_WORD_COUNT) {
            nextCard();
            return;
        }

        const parts = words.map(splitWordParts);

        const blankableIndices = parts
            .map((p, i) => ({ i, len: p.core.length }))
            .filter(p => p.len >= 3)
            .map(p => p.i);

        const candidateIndices = blankableIndices.length > 0
            ? blankableIndices
            : parts.map((_, i) => i).filter(i => parts[i].core.length > 0);

        const blanksCount = Math.min(
            5,
            Math.max(1, Math.round(words.length / 4)),
            candidateIndices.length
        );

        const chosenIndices = new Set(shuffle(candidateIndices).slice(0, blanksCount));

        const newTokens: Token[] = [];
        const newBlanks: Blank[] = [];

        parts.forEach((part, i) => {
            if (chosenIndices.has(i)) {
                newBlanks.push({ index: i, correctCore: part.core, filled: null });
                newTokens.push({ kind: "blank", index: i, leading: part.leading, trailing: part.trailing, correctCore: part.core });
            } else {
                newTokens.push({ kind: "text", text: part.leading + part.core + part.trailing });
            }
        });

        const correctWords = newBlanks.map(b => b.correctCore);

        const distractorWords: string[] = [];
        const otherCards = (cards ?? []).filter(c => c.id !== card.id);

        for (const other of shuffle(otherCards)) {
            const otherWords = splitIntoWords(other.definition ?? "")
                .map(w => splitWordParts(w).core)
                .filter(w => w.length >= 3);

            for (const w of otherWords) {
                if (!correctWords.some(cw => normalize(cw) === normalize(w)) &&
                    !distractorWords.some(dw => normalize(dw) === normalize(w))) {
                    distractorWords.push(w);
                }
            }
        }

        const desiredDistractorCount = correctWords.length;
        const chosenDistractors = shuffle(distractorWords).slice(0, desiredDistractorCount);

        const pool = shuffle([
            ...correctWords.map((text, i) => ({ id: `blank-word-${i}-${text}`, text })),
            ...chosenDistractors.map((text, i) => ({ id: `distractor-${i}-${text}`, text })),
        ]);

        setTokens(newTokens);
        setBlanks(newBlanks);
        setPoolItems(pool);
        setIsLocked(false);
        setStatus("idle");
        startTimeRef.current = Date.now();
    }, [card?.id, cards]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
    );

    const handleDragStart = (event: DragStartEvent) => {
        const id = event.active.id as string;
        const data = event.active.data.current as { text: string } | undefined;
        setActiveDrag({ id, text: data?.text ?? "" });
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveDrag(null);
        if (isLocked) return;

        const { active, over } = event;
        if (!over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        if (activeId.startsWith("pool:")) {
            const wordId = activeId.slice("pool:".length);
            const word = poolItems.find(w => w.id === wordId);
            if (!word) return;

            if (overId.startsWith("blank:")) {
                const blankIndex = Number(overId.slice("blank:".length));
                const target = blanks.find(b => b.index === blankIndex);
                const displaced = target?.filled ?? null;

                setBlanks(prev => prev.map(b => b.index === blankIndex ? { ...b, filled: word } : b));
                setPoolItems(prev => {
                    const withoutDragged = prev.filter(w => w.id !== word.id);
                    return displaced ? [...withoutDragged, displaced] : withoutDragged;
                });
            }
        } else if (activeId.startsWith("blank:")) {
            const sourceIndex = Number(activeId.slice("blank:".length));
            const source = blanks.find(b => b.index === sourceIndex);
            if (!source?.filled) return;

            if (overId === "pool-zone") {
                const word = source.filled;
                setBlanks(prev => prev.map(b => b.index === sourceIndex ? { ...b, filled: null } : b));
                setPoolItems(prev => (prev.some(w => w.id === word.id) ? prev : [...prev, word]));
            } else if (overId.startsWith("blank:")) {
                const targetIndex = Number(overId.slice("blank:".length));
                if (targetIndex === sourceIndex) return;

                const target = blanks.find(b => b.index === targetIndex);

                setBlanks(prev => prev.map(b => {
                    if (b.index === sourceIndex) return { ...b, filled: target?.filled ?? null };
                    if (b.index === targetIndex) return { ...b, filled: source.filled };
                    return b;
                }));
            }
        }
    };

    const allFilled = blanks.length > 0 && blanks.every(b => b.filled !== null);

    const handleCheck = async () => {
        if (isLocked || !allFilled) return;
        setIsLocked(true);

        const isCorrect = blanks.every(b => normalize(b.filled!.text) === normalize(b.correctCore));
        const durationMs = Date.now() - startTimeRef.current;
        const userAnswer = blanks.map(b => `${b.index}:${b.filled!.text}`).join(",");

        const serverCorrect = await sumbitResult(isCorrect, durationMs, 0, userAnswer);

        if (serverCorrect) {
            setStatus("correct");
            setTimeout(nextCard, CORRECT_ANIM_MS);
        } else {
            setStatus("wrong");
            setBlanks(prev => prev.map(b => ({ ...b, filled: { id: `answer-${b.index}`, text: b.correctCore } })));
            setTimeout(nextCard, WRONG_ANIM_MS + 900);
        }
    };

    const blankByIndex = useMemo(() => {
        const map = new Map<number, Blank>();
        blanks.forEach(b => map.set(b.index, b));
        return map;
    }, [blanks]);

    if (!card) return <div>Loading...</div>;

    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center gap-[5vh]">
            <div className="mx-auto flex w-[90%] max-h-[18vh] flex-col items-center justify-center gap-[2vh]">
                {card.termImageUrl && (
                    <img
                        src={card.termImageUrl}
                        alt="Term"
                        className="max-h-[10vh] max-w-full rounded-[1.5vh] object-contain shadow-sm pointer-events-none select-none"
                    />
                )}
                {card.term && (
                    <div className="w-full min-w-0">
                        <CardContentRenderer
                            text={card.term}
                            className="text-center text-[5vh]! font-medium text-text leading-normal! select-none"
                        />
                    </div>
                )}
            </div>

            <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                <div className="flex w-[85%] max-w-[900px] flex-col items-center gap-[3vh]">
                    <div
                        className={`flex w-full flex-wrap items-center justify-center gap-x-[0.6vw] gap-y-[1.5vh]
                        rounded-[1.5vh] px-[2vw] py-[3vh] transition-colors duration-300
                        ${status === "correct" ? "border-[0.2vh] border-green-400 bg-green-50" :
                                status === "wrong" ? "border-[0.2vh] border-red-300 bg-red-50" :
                                    ""}`}
                    >
                        {tokens.map((token, i) => {
                            if (token.kind === "text") {
                                return (
                                    <div key={i} className="select-none">
                                        <CardContentRenderer
                                            text={token.text}
                                            className="text-[2.4vh]! text-text leading-normal!"
                                        />
                                    </div>
                                );
                            }

                            const blank = blankByIndex.get(token.index);

                            return (
                                <span key={i} className="inline-flex items-center">
                                    {token.leading && <span className="text-[2.4vh] text-text select-none">{token.leading}</span>}
                                    <BlankSlot
                                        index={token.index}
                                        filled={blank?.filled ?? null}
                                        disabled={isLocked}
                                    />
                                    {token.trailing && <span className="text-[2.4vh] text-text select-none">{token.trailing}</span>}
                                </span>
                            );
                        })}
                    </div>

                    <PoolZone items={poolItems} disabled={isLocked} />

                    {status === "wrong" && (
                        <p className="text-[1.8vh] font-medium text-red-500 select-none">
                            {t("TeachingMethod.CompleteSentence.CorrectAnswerShown")}
                        </p>
                    )}

                    <button
                        onClick={handleCheck}
                        disabled={isLocked || !allFilled}
                        className="rounded-[1vh] bg-accent px-[3vw] py-[1.5vh] text-[2vh] font-semibold text-white
                        shadow-default transition-opacity hover:opacity-90 disabled:opacity-40">
                        {t("TeachingMethod.CompleteSentence.Check")}
                    </button>
                </div>

                <DragOverlay>
                    {activeDrag && (
                        <div className={CHIP_STYLE}>
                            <CardContentRenderer
                                text={activeDrag.text}
                                className="text-[2.2vh]! font-medium leading-normal!"
                            />                        </div>
                    )}
                </DragOverlay>
            </DndContext>
        </div>
    );
}

type BlankSlotProps = {
    index: number;
    filled: PoolWord | null;
    disabled: boolean;
};

function BlankSlot({ index, filled, disabled }: BlankSlotProps) {
    const { setNodeRef: setDropRef, isOver } = useDroppable({
        id: `blank:${index}`,
        disabled,
    });

    const { attributes, listeners, setNodeRef: setDragRef, isDragging } = useDraggable({
        id: `blank:${index}`,
        data: { text: filled?.text ?? "" },
        disabled: disabled || !filled,
    });

    if (filled) {
        return (
            <span
                ref={setDropRef}
                className={`inline-flex mx-[0.3vw] rounded-[0.8vh] transition-colors duration-150
                ${isOver ? "ring-[0.2vh] ring-accent" : ""}`}
            >
                <div
                    ref={setDragRef}
                    {...attributes}
                    {...listeners}
                    style={{ opacity: isDragging ? 0.3 : 1 }}
                    className={`${CHIP_STYLE} border-accent/30 text-accent
                    ${disabled ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
                >
                    <CardContentRenderer
                        text={filled.text}
                        className="text-[2.2vh]! font-medium leading-normal!"
                    />
                </div>
            </span>
        );
    }

    return (
        <span
            ref={setDropRef}
            className={`inline-flex items-center justify-center mx-[0.3vw] min-w-[4vw] h-[4vh] px-[0.6vw]
            rounded-[0.6vh] border-b-[0.25vh] whitespace-nowrap transition-colors duration-150
            ${isOver ? "bg-accent/10 border-accent" : "border-hint/50 border-dashed"}`}
        />
    );
}

type PoolZoneProps = {
    items: PoolWord[];
    disabled: boolean;
};

function PoolZone({ items, disabled }: PoolZoneProps) {
    const { setNodeRef } = useDroppable({ id: "pool-zone" });

    return (
        <div
            ref={setNodeRef}
            className="flex w-full min-h-[8vh] flex-wrap items-center justify-center gap-[1vh] rounded-[1.5vh]
             border-dashed border-hint/20 px-[2vw] py-[2vh]"
        >
            {items.map((item) => (
                <PoolWordChip key={item.id} item={item} disabled={disabled} />
            ))}
        </div>
    );
}

type PoolWordChipProps = {
    item: PoolWord;
    disabled: boolean;
};

function PoolWordChip({ item, disabled }: PoolWordChipProps) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: `pool:${item.id}`,
        data: { text: item.text },
        disabled,
    });

    return (
        <div
            ref={setNodeRef}
            {...attributes}
            {...listeners}
            style={{ opacity: isDragging ? 0.3 : 1 }}
            className={`${CHIP_STYLE} ${disabled ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
        >
            <CardContentRenderer
                text={item.text}
                className="text-[2.2vh]! font-medium leading-normal!"
            />
        </div>
    );
}