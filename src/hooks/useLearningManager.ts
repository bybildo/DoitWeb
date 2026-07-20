import type {CardResponse, TeachingMethodsType, UpdateCardStatisticsRequest } from "@api/dtos";
import { useTeachingMethodsBuild } from "@contexts/TeachingMethodsContext";

export function useLearningManager(methodType: TeachingMethodsType) {
    const {cards, currentIndex, setCurrentCardIndex, save} = useTeachingMethodsBuild();

    const card = cards?.[currentIndex];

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
            mistakesCount:   mistakesCount,
            userAnswer: userAnswer
        }

        save(newStatistics);
    }

    function sumbitAndNext(card: CardResponse, isCorrect: boolean, durationMs: number, mistakesCount: number = 0, userAnswer: string | null = null) {
        sumbitResult(card, isCorrect, durationMs, mistakesCount, userAnswer);
        nextCard();
    }

    return {card, cards, nextCard, prevCard, sumbitResult, sumbitAndNext};
}