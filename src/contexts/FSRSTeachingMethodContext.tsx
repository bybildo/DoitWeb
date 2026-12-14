import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CardSideType, type CardFsrsTeachingResponse, type CardResponse, type UpdateCardStatisticsRequest } from "@api/dtos";
import { useFsrsCardsListLoader as useLessonFsrsCardsListLoader, useFsrsCardStatisticsUpdate } from "@hooks/LessonsQueryHooks";
import { useFsrsCardsListLoader as useCollectionFsrsCardsListLoader } from "@hooks/CollectionQueryHooks";
import { shuffle } from "@utils/Shuffle";
import { useGlobalBuild } from "./GlobalContext";

export const FSRSTeachingMethodContext = createContext<FSRSTeachingMethodContextType | null>(null);

type FSRSProviderProps = {
    children: React.ReactNode;
    contentType?: "lesson" | "collection";
};

export function FSRSTeachingMethodsProvider({ children, contentType = "lesson" }: FSRSProviderProps) {
    const navigate = useNavigate();
    const { id } = useParams();

    const { setIsEnergyUpdate } = useGlobalBuild();

    if (!id) {
        throw new Error("FSRSTeachingMethodsProvider must be used within a route with id");
    }

    const isCollection = contentType === "collection";

    const { data: lessonSessionData } = useLessonFsrsCardsListLoader({ contentId: isCollection ? "" : id });
    const { data: collectionSessionData } = useCollectionFsrsCardsListLoader({ contentId: isCollection ? id : "" });

    const sessionData = isCollection ? collectionSessionData : lessonSessionData;

    const { mutateAsync: updateCard } = useFsrsCardStatisticsUpdate(id);

    const fsrsCardsResponse = sessionData?.queue;
    const allCardsPool = sessionData?.allCards;

    const cards = fsrsCardsResponse?.map(fsrsCardResponse => fsrsCardResponse.card);
    const [currentIndex, setCurrentCardIndex] = useState(0);

    useEffect(() => {
        if (cards && cards.length > 0 && currentIndex >= cards.length) {
            navigate(-1);
        }
    }, [currentIndex, cards, navigate]);

    function getOptionCardsSet(length: number): { card: CardResponse, isCorrect: boolean }[] {
        if (!cards || !cards[currentIndex] || !allCardsPool) return [];

        const correctCard = cards[currentIndex];

        const incorrectCards = allCardsPool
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

    async function save(newStatistics: UpdateCardStatisticsRequest): Promise<boolean> {
        const isSuccess = await updateCard(newStatistics);

        setIsEnergyUpdate(true);

        return isSuccess;
    }

    return (
        <FSRSTeachingMethodContext.Provider value={{
            fsrsCardsResponse, cards, currentIndex, setCurrentCardIndex, save, getOptionCardsSet
        }}>
            <div className="absolute ml-[1vw] mt-[0.5vw] flex items-baseline text-[26px] select-none">
                <>
                    <span className="font-bold text-text">
                        {Math.min(currentIndex + 1, cards?.length ?? 1)}
                    </span>
                    <span className="ml-1 text-[21px] text-hint">
                        / {cards?.length ?? 0}
                    </span>
                </>
            </div>

            {children}
        </FSRSTeachingMethodContext.Provider>
    );
}

type FSRSTeachingMethodContextType = {
    fsrsCardsResponse: CardFsrsTeachingResponse[] | undefined
    cards: (CardResponse & { side?: CardSideType })[] | undefined
    currentIndex: number
    setCurrentCardIndex: (index: number | ((prev: number) => number)) => void
    save: (newStatistics: UpdateCardStatisticsRequest) => Promise<boolean>
    getOptionCardsSet: (length: number) => { card: CardResponse, isCorrect: boolean }[]
};


export const useFSRSTeachingMethodsBuild = () => {
    const ctx = useContext(FSRSTeachingMethodContext);

    if (!ctx) {
        throw new Error("useFSRSTeachingMethods must be used within FSRSTeachingMethodsProvider");
    }

    return ctx;
};