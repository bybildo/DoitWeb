import type { OptionalCard } from "@app-types/types";
import type { CardResponse, TeachingMethodsType, UpdateCardStatisticsRequest } from "@api/dtos";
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

    function nextCard() {
        setCurrentCardIndex(currentIndex + 1);
    }

    function prevCard() {
        setCurrentCardIndex(currentIndex - 1);
    }

    function sumbitResult(card: CardResponse, isCorrect: boolean, durationMs: number, mistakesCount: number = 0, userAnswer: string | null = null) {
        const newStatistics: UpdateCardStatisticsRequest = {
            teachingMethod: methodType,
            cardId: card.id,
            isCorrect: isCorrect,
            durationMs: durationMs,
            mistakesCount: mistakesCount,
            userAnswer: userAnswer
        }

        save(newStatistics);
    }

    function sumbitAndNext(card: CardResponse, isCorrect: boolean, durationMs: number, mistakesCount: number = 0, userAnswer: string | null = null) {
        sumbitResult(card, isCorrect, durationMs, mistakesCount, userAnswer);
        nextCard();
    }

    return { card, cards, optionCards, nextCard, prevCard, sumbitResult, sumbitAndNext };
}