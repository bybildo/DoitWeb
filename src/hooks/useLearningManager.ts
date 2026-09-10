import type { OptionalCard } from "@app-types/types";
import { CardSideType, type CardResponse, type TeachingMethodsType, type UpdateCardStatisticsRequest } from "@api/dtos";
import { TeachingMethodsContext, useTeachingMethodsBuild } from "@contexts/TeachingMethodsContext";
import { useContext, useEffect, useMemo, useState } from 'react';
import { FSRSTeachingMethodContext } from "@contexts/FSRSTeachingMethodContext";

type Props = {
    methodType: TeachingMethodsType,
    optionsLength?: number
}

export function useLearningManager({ methodType, optionsLength = -1 }: Props) {
    const standardCtx = useContext(TeachingMethodsContext);
    const fsrsCtx = useContext(FSRSTeachingMethodContext);

    const ctx = standardCtx ?? fsrsCtx;
    
    if (!ctx) {
        throw new Error("useLearningManager must be used within TeachingMethodsProvider or FSRSTeachingMethodsProvider");
    }
    
    const isFsrsMode = fsrsCtx !== null;
    const type = standardCtx?.type ?? "term";
    const setProgress = standardCtx?.setProgress ?? (() => { });

    const { cards, currentIndex, setCurrentCardIndex, save, getOptionCardsSet } = ctx;

    const card = cards?.[currentIndex];
    const [optionCards, setOptionCards] = useState<OptionalCard[]>([]);

    useEffect(() => {
        if (optionsLength > 0)
            setOptionCards(getOptionCardsSet(optionsLength));
    }, [currentIndex, cards]);

    useEffect(() => {
        if (optionsLength <= 0) return;
        if (!cards?.[currentIndex]) return;

        setOptionCards(getOptionCardsSet(optionsLength));
    }, [currentIndex, cards, optionsLength]);

    function nextCard() {
        setCurrentCardIndex(currentIndex + 1);
    }

    function prevCard() {
        setCurrentCardIndex(currentIndex - 1);
    }

    async function sumbitResult(isCorrect: boolean, durationMs: number, mistakesCount: number = 0, userAnswer: string | null = null, overrideCardId: number | null = null): Promise<boolean> {
        const newStatistics: UpdateCardStatisticsRequest = {
            teachingMethod: methodType,
            cardId: overrideCardId ?? card!.id,
            isCorrect: isCorrect,
            durationMs: durationMs,
            mistakesCount: mistakesCount,
            userAnswer: userAnswer,
            cardSide: card!.side ?? CardSideType.Term
        }

        return await save(newStatistics);
    }

    async function sumbitAndNext(isCorrect: boolean, durationMs: number, mistakesCount: number = 0, userAnswer: string | null = null, overrideCardId: number | null = null): Promise<boolean> {
        const result = await sumbitResult(isCorrect, durationMs, mistakesCount, userAnswer, overrideCardId);
        nextCard();

        return result;
    }

    return { card, cards, optionCards, nextCard, prevCard, sumbitResult, sumbitAndNext, setIndex: setCurrentCardIndex, type, setProgress, isFsrsMode };
}

type Card = CardResponse & { side?: CardSideType };

function buildBatches(cards: Card[], batchSize: number): Card[][] {
    const total = cards.length;
    if (total === 0) return [];

    const batches: Card[][] = [];
    for (let i = 0; i < total; i += batchSize) {
        batches.push(cards.slice(i, i + batchSize));
    }

    if (batches.length > 1) {
        const last = batches[batches.length - 1];

        if (last.length > 0 && last.length < 3) {
            const need = 3 - last.length; // 1 -> need 2, 2 -> need 1
            const lastIds = new Set(last.map(c => c.id));
            const pool = cards.filter(c => !lastIds.has(c.id));

            for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
            }

            const padding = pool.slice(0, need);
            batches[batches.length - 1] = [...last, ...padding];
        }
    }

    return batches;
}

type PropsMatch = {
    methodType: TeachingMethodsType,
    batchSize?: number
}

export function useMatchingManager({ methodType, batchSize = 3 }: PropsMatch) {
    const { cards, currentIndex, setCurrentCardIndex, save } = useTeachingMethodsBuild();

    const batches = useMemo(() => {
        if (!cards || cards.length === 0) return [];
        return buildBatches(cards, batchSize);
    }, [cards, batchSize]);

    const boundaries = useMemo(() => {
        const result: number[] = [];
        let acc = 0;
        for (const b of batches) {
            result.push(acc);
            acc += b.length;
        }
        return result;
    }, [batches]);

    const batchIndex = useMemo(() => {
        let idx = 0;
        for (let k = 0; k < boundaries.length; k++) {
            if (boundaries[k] <= currentIndex) idx = k;
            else break;
        }
        return idx;
    }, [boundaries, currentIndex]);

    const batchCards = useMemo(() => batches[batchIndex] ?? [], [batches, batchIndex]);

    function advanceIndex(matchedSoFar: number, batchTotal: number) {
        const startBoundary = boundaries[batchIndex] ?? 0;
        const nextIdx = batchIndex + 1;
        const nextBoundary = nextIdx < boundaries.length
            ? boundaries[nextIdx]
            : (cards?.length ?? currentIndex);

        const slots = nextBoundary - startBoundary;

        if (matchedSoFar >= batchTotal) {
            setCurrentCardIndex(nextBoundary);
        } else {
            const proposed = startBoundary + Math.min(matchedSoFar, Math.max(slots - 1, 0));
            setCurrentCardIndex(proposed);
        }
    }

    async function submitResult(isCorrect: boolean, durationMs: number, mistakesCount: number, cardId: number, side: CardSideType) {
        return await save({
            teachingMethod: methodType,
            cardId,
            isCorrect,
            durationMs,
            mistakesCount,
            userAnswer: null,
            cardSide: side,
        });
    }

    return { batchCards, advanceIndex, submitResult };
}