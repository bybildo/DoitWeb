import type { CardResponse, UpdateCardStatisticsRequest } from "@api/dtos";
import type { OptionalCard } from "@app-types/types";
import { useCardStatisticsUpdate } from "@hooks/CardsQueryHooks";
import { useCardsListLoader } from "@hooks/LessonsQueryHooks";
import { shuffle } from "@utils/shuffle";
import { createContext, useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

export function TeachingMethodsProvider({ children }: any) {
    const { id } = useParams();
    if (!id) { throw new Error("TeachingMethodsProvider must be used within a route with id"); }

    const { data: cards } = useCardsListLoader(id!);
    const { mutateAsync: updateCard } = useCardStatisticsUpdate();

    const [shuffledCards, setShuffledCards] = useState<CardResponse[]>([]);
    const [currentIndex, setCurrentCardIndex] = useState(0);

    useEffect(() => {
        if (cards && cards.length > 0) {
            setCurrentCardIndex(0);
            setShuffledCards(shuffle([...cards]));
        }
    }, [cards]);

    function getOptionCardsSet(length: number): OptionalCard[] {
        if (shuffledCards.length === 0) return [];

        const correctCard = shuffledCards[currentIndex];

        const incorrectCards = shuffledCards
            .filter(card => card.id !== correctCard.id)
            .map(card => ({
                card,
                isCorrect: false,
            }));

        return shuffle([
            { card: correctCard, isCorrect: true },
            ...shuffle(incorrectCards).slice(0, length - 1),
        ]);
    }

    function save(newStatistics: UpdateCardStatisticsRequest) {
        updateCard(newStatistics);
    }

    return (
        <TeachingMethodsContext.Provider value={{ cards: shuffledCards, currentIndex, setCurrentCardIndex, save, getOptionCardsSet }}>
            {children}
        </TeachingMethodsContext.Provider>
    );
}

const TeachingMethodsContext = createContext<TeachingMethodsContextType | null>(null);

type TeachingMethodsContextType = {
    cards: CardResponse[] | undefined
    currentIndex: number
    setCurrentCardIndex: (index: number) => void
    save: (newStatistics: UpdateCardStatisticsRequest) => void
    getOptionCardsSet: (length: number) => { card: CardResponse, isCorrect: boolean }[]
};

export const useTeachingMethodsBuild = () => {
    const ctx = useContext(TeachingMethodsContext);

    if (!ctx) {
        throw new Error("useTeachingMethodsBuild must be used within TeachingMethodsProvider");
    }

    return ctx;
};