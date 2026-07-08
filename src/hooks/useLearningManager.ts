import type { CardResponse, TeachingMethodsType, UpdateCardStatisticsRequest } from "@api/dtos";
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

    function sumbitResult(card : CardResponse, isCorrect : boolean, timeSpent : number, mistakesCount : number) {
        const newStatistics : UpdateCardStatisticsRequest = {
            cardId: card.id!,
            methodType: methodType,
            isCorrect: isCorrect,
            timeSpent: timeSpent,
            mistakesCount: mistakesCount
        };

        save(newStatistics);
    }

    function sumbitAndNext(card : CardResponse, isCorrect : boolean, timeSpent : number, mistakesCount : number) {
        sumbitResult(card, isCorrect, timeSpent, mistakesCount);
        nextCard();
    }

    return {card, cards, nextCard, prevCard, sumbitResult, sumbitAndNext};
}