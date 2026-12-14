import { CardSideType, type CardResponse, type UpdateCardStatisticsRequest } from "@api/dtos";
import type { OptionalCard } from "@app-types/types";
import { FlipDefinitionIcon } from "@components/icons/flipDef";
import { FlipMixedIcon } from "@components/icons/flipMixed";
import { FlipTermIcon } from "@components/icons/flipTerm";
import CircularProgressBar from "@components/ui/CircularProgressBar";
import { useCardStatisticsUpdate } from "@hooks/LessonsQueryHooks";
import { useCardsListLoader as useLessonCardsListLoader } from "@hooks/LessonsQueryHooks";
import { useCardsListLoader as useCollectionCardsListLoader } from "@hooks/CollectionQueryHooks";
import { shuffle } from "@utils/Shuffle";
import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useGlobalBuild } from "./GlobalContext";

export const TypeOptions = {
    Term: "term",
    Definition: "definition",
    Mixed: "mixed",
} as const;
export type TypeOptions = typeof TypeOptions[keyof typeof TypeOptions];

type ProviderProps = {
    children: React.ReactNode;
    contentType?: "lesson" | "collection";
};

export function TeachingMethodsProvider({ children, contentType = "lesson" }: ProviderProps) {
    const navigate = useNavigate();
    const { id } = useParams();

    const { setIsEnergyUpdate } = useGlobalBuild();

    const [searchParams, setSearchParams] = useSearchParams();
    const type = searchParams.get("type");

    if (!id) { throw new Error("TeachingMethodsProvider must be used within a route with id"); }

    const isCollection = contentType === "collection";

    const { data: lessonCards } = useLessonCardsListLoader(isCollection ? "" : id);
    const { data: collectionCards } = useCollectionCardsListLoader(isCollection ? id : "");
    const cards = isCollection ? collectionCards : lessonCards;

    const { mutateAsync: updateCard } = useCardStatisticsUpdate(id);

    const [isChangeSideAllowed, setIsChangeSideAllowed] = useState(true);
    const [shuffledCards, setShuffledCards] = useState<(CardResponse & { side?: CardSideType })[]>([]);
    const [currentIndex, setCurrentCardIndex] = useState(0);
    const [progress, setProgress] = useState(-1);

    useEffect(() => {
        if (cards && cards.length > 0) {
            startOver(shuffle([...cards]));
        }
    }, [cards]);

    useEffect(() => {
        let currentSide = currentCardSide;
        if (!isChangeSideAllowed) currentSide = TypeOptions.Term;

        if (cards && cards.length > 0) {
            if (currentSide === TypeOptions.Term)
                startOver(shuffle(cards.map(card => ({ ...card, side: CardSideType.Term }))));
            else if (currentSide === TypeOptions.Definition)
                startOver(shuffle(cards.map(card => ({
                    ...card, term: card.definition, definition: card.term,
                    termImageUrl: card.definitionImageUrl, definitionImageUrl: card.termImageUrl, side: CardSideType.Definition,
                    definitionAudioUrl: card.termAudioUrl, termAudioUrl: card.definitionAudioUrl, definitionWordCount: card.termWordCount, termWordCount: card.definitionWordCount
                }))));
            else if (currentSide === TypeOptions.Mixed) {
                const shaffledCards = shuffle([...cards]);
                const firstHalfCards = shaffledCards.slice(0, Math.floor(shaffledCards.length / 2))
                    .map(card => ({
                        ...card, term: card.definition, definition: card.term,
                        termImageUrl: card.definitionImageUrl, definitionImageUrl: card.termImageUrl, side: CardSideType.Definition,
                        definitionAudioUrl: card.termAudioUrl, termAudioUrl: card.definitionAudioUrl, definitionWordCount: card.termWordCount, termWordCount: card.definitionWordCount
                    }));
                const secondHalfCards = shaffledCards.slice(Math.floor(shaffledCards.length / 2))
                    .map(card => ({ ...card, side: CardSideType.Term }));
                startOver(shuffle([...firstHalfCards, ...secondHalfCards]));
            }
        }
    }, [type, cards]);

    useEffect(() => {
        if (shuffledCards.length === 0) return;

        if (currentIndex >= shuffledCards.length) {
            navigate(-1);
        }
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

    const currentCardSide = (type === "definition" || type === "d") ? TypeOptions.Definition : (type === "mixed" || type === "m")
        ? TypeOptions.Mixed
        : TypeOptions.Term;

    function toggleType() {
        if (!isChangeSideAllowed) return;

        const currentSide = currentCardSide;
        let nextType: TypeOptions = TypeOptions.Term;

        if (currentSide === TypeOptions.Term) {
            nextType = TypeOptions.Definition;
        } else if (currentSide === TypeOptions.Definition) {
            nextType = TypeOptions.Mixed;
        } else if (currentSide === TypeOptions.Mixed) {
            nextType = TypeOptions.Term;
        }

        const newParams = new URLSearchParams(searchParams);
        newParams.set("type", nextType);
        setSearchParams(newParams, { replace: true });
    }

    async function save(newStatistics: UpdateCardStatisticsRequest): Promise<boolean> {
        const isSuccess = await updateCard(newStatistics);

        setIsEnergyUpdate(true);

        return isSuccess;
    }

    return (
        <TeachingMethodsContext.Provider value={{
            type: currentCardSide, cards: shuffledCards, currentIndex, setCurrentCardIndex, save, getOptionCardsSet,
            setIsChangeSideAllowed, setProgress
        }}>
            <div className="absolute ml-[1vw] mt-[0.5vw] flex items-baseline text-[26px] select-none">
                {progress === -1 ?
                    <>
                        <span className="font-bold text-text">
                            {Math.min(currentIndex + 1, cards?.length ?? 1)}
                        </span>
                        <span className="ml-1 text-[21px] text-hint">
                            / {cards?.length ?? 0}
                        </span>
                    </> :
                    <CircularProgressBar
                        className="w-15 h-15 p-8"
                        progress={progress}
                        bgColor="#e5e7eb"
                        fgColor="var(--color-accent)"
                    />}
            </div>

            {isChangeSideAllowed &&
                <div className="absolute right-[1vw] top-[0.5vw] flex h-[3vw] w-[3vw] z-10 cursor-pointer select-none items-center justify-center rounded-full 
                bg-primary shadow-default text-accent transition-shadow duration-200 hover:shadow-default/23"
                    onClick={toggleType}>
                    {currentCardSide === "term" && (<FlipTermIcon className="w-[1.5vw] h-[1.5vw]" />)}
                    {currentCardSide === "definition" && (<FlipDefinitionIcon className="w-[1.5vw] h-[1.5vw]" />)}
                    {currentCardSide === "mixed" && (<FlipMixedIcon className="w-[1.5vw] h-[1.5vw]" />)}
                </div>
            }
            {children}
        </TeachingMethodsContext.Provider>
    );
}

export const TeachingMethodsContext = createContext<TeachingMethodsContextType | null>(null);

type TeachingMethodsContextType = {
    setIsChangeSideAllowed: (value: boolean) => void
    type: TypeOptions
    cards: (CardResponse & { side?: CardSideType })[] | undefined
    currentIndex: number
    setCurrentCardIndex: (index: number) => void
    save: (newStatistics: UpdateCardStatisticsRequest) => Promise<boolean>
    getOptionCardsSet: (length: number) => { card: CardResponse, isCorrect: boolean }[]
    setProgress: (value: number) => void
};

export const useTeachingMethodsBuild = () => {
    const ctx = useContext(TeachingMethodsContext);

    if (!ctx) {
        throw new Error("useTeachingMethodsBuild must be used within TeachingMethodsProvider");
    }

    return ctx;
};