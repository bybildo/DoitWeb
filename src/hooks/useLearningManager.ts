import type { OptionalCard } from "@app-types/types";
import { CardSideType, type TeachingMethodsType, type UpdateCardStatisticsRequest } from "@api/dtos";
import { useTeachingMethodsBuild } from "@contexts/TeachingMethodsContext";
import { useEffect, useState } from 'react';

export function useLearningManager(methodType: TeachingMethodsType, optionsLength: number = -1) {
    const { cards, currentIndex, setCurrentCardIndex, save, getOptionCardsSet } = useTeachingMethodsBuild();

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

        console.log(newStatistics);
        return await save(newStatistics);
    }

    async function sumbitAndNext(isCorrect: boolean, durationMs: number, mistakesCount: number = 0, userAnswer: string | null = null, overrideCardId: number | null = null): Promise<boolean> {
        const result = await sumbitResult(isCorrect, durationMs, mistakesCount, userAnswer, overrideCardId);
        nextCard();

        return result;
    }

    return { card, cards, optionCards, nextCard, prevCard, sumbitResult, sumbitAndNext };
}