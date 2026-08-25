import { CardSideType, type CardResponse, type UpdateCardStatisticsRequest } from "@api/dtos";
import type { OptionalCard } from "@app-types/types";
import { useCardStatisticsUpdate } from "@hooks/LessonsQueryHooks";
import { useCardsListLoader } from "@hooks/LessonsQueryHooks";
import { shuffle } from "@utils/shuffle";
import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

export const TypeOptions = {
    Term: "term",
    Definition: "definition",
    Mixed: "mixed",
} as const;
export type TypeOptions = typeof TypeOptions[keyof typeof TypeOptions];

export function TeachingMethodsProvider({ children }: any) {
    const navigate = useNavigate();
    const { id } = useParams();

    const [searchParams] = useSearchParams();
    const type = searchParams.get("type");

    if (!id) { throw new Error("TeachingMethodsProvider must be used within a route with id"); }

    const { data: cards } = useCardsListLoader(id!);
    const { mutateAsync: updateCard } = useCardStatisticsUpdate(id);

    const [shuffledCards, setShuffledCards] = useState<(CardResponse & { side?: CardSideType })[]>([]);
    const [currentIndex, setCurrentCardIndex] = useState(0);

    useEffect(() => {
        if (cards && cards.length > 0) {
            startOver(shuffle([...cards]));
        }
    }, [cards]);

    useEffect(() => {
        const currentSide = getCurrentSide();
        if (cards && cards.length > 0) {
            if (currentSide === TypeOptions.Term)
                startOver(shuffle(cards.map(card => ({ ...card, side: CardSideType.Term }))));
            else if (currentSide === TypeOptions.Definition)
                startOver(shuffle(cards.map(card => ({
                    ...card, term: card.definition, definition: card.term,
                    termImageUrl: card.definitionImageUrl, definitionImageUrl: card.termImageUrl, side: CardSideType.Definition,
                    definitionAudioUrl: card.termAudioUrl, termAudioUrl: card.definitionAudioUrl
                }))));
            else if (currentSide === TypeOptions.Mixed) {
                const shaffledCards = shuffle([...cards]);
                const firstHalfCards = shaffledCards.slice(0, Math.floor(shaffledCards.length / 2))
                    .map(card => ({
                        ...card, term: card.definition, definition: card.term,
                        termImageUrl: card.definitionImageUrl, definitionImageUrl: card.termImageUrl, side: CardSideType.Definition,
                        definitionAudioUrl: card.termAudioUrl, termAudioUrl: card.definitionAudioUrl
                    }));
                const secondHalfCards = shaffledCards.slice(Math.floor(shaffledCards.length / 2))
                    .map(card => ({ ...card, side: CardSideType.Term }));
                startOver(shuffle([...firstHalfCards, ...secondHalfCards]));
            }
        }
    }, [type, cards]);

    useEffect(() => {
        if (shuffledCards.length === 0) return;

        if (currentIndex >= shuffledCards.length)
            navigate(`/lessons/${id}`);
    }, [currentIndex, shuffledCards, navigate, id]);

    function getOptionCardsSet(length: number): OptionalCard[] {
        const correctCard = shuffledCards[currentIndex];

        if (!correctCard)
            return [];

        const incorrectCards = shuffledCards
            .filter(card => card.id !== correctCard.id && (card.definition || card.definitionImageUrl))
            .map(card => ({
                card,
                isCorrect: false,
            }));

        return shuffle([
            { card: correctCard, isCorrect: true },
            ...shuffle(incorrectCards).slice(0, length - 1),
        ]);
    }

    function startOver(newCards: CardResponse[]) {
        setShuffledCards(newCards);
        setCurrentCardIndex(0);
    }

    function getCurrentSide(): TypeOptions {
        if (type === "definition" || type === "d")
            return TypeOptions.Definition;
        else if (type === "mixed" || type === "m")
            return TypeOptions.Mixed;

        return TypeOptions.Term;
    }

    async function save(newStatistics: UpdateCardStatisticsRequest): Promise<boolean> {
        return await updateCard(newStatistics);
    }

    return (
        <TeachingMethodsContext.Provider value={{ cards: shuffledCards, currentIndex, setCurrentCardIndex, save, getOptionCardsSet }}>
            <div className="absolute ml-[1vw] mt-[0.5vw] flex items-baseline text-[26px] select-none">
                <span className="font-bold text-text">
                    {Math.min(currentIndex + 1, cards?.length!)}
                </span>
                <span className="ml-1 text-[21px] text-hint">
                    / {cards?.length}
                </span>
            </div>
            {children}
        </TeachingMethodsContext.Provider>
    );
}

const TeachingMethodsContext = createContext<TeachingMethodsContextType | null>(null);

type TeachingMethodsContextType = {
    cards: (CardResponse & { side?: CardSideType })[] | undefined
    currentIndex: number
    setCurrentCardIndex: (index: number) => void
    save: (newStatistics: UpdateCardStatisticsRequest) => Promise<boolean>
    getOptionCardsSet: (length: number) => { card: CardResponse, isCorrect: boolean }[]
};

export const useTeachingMethodsBuild = () => {
    const ctx = useContext(TeachingMethodsContext);

    if (!ctx) {
        throw new Error("useTeachingMethodsBuild must be used within TeachingMethodsProvider");
    }

    return ctx;
};