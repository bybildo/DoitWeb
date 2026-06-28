import type { CardInBuilder } from "@app-types/CardInBuilder";
import type { ErrorItem } from "@app-types/errorItem";
import type { LessonValidationErrors } from "@domain/validators/AddLessonValidation.type";
import type { AddLessonRequest, CardRequest } from "api/dtos";
import { validateLesson } from "@domain/validators/AddLessonValidator";
import { useAddCardsBuiler } from "@hooks/useAddCardsBuiler";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { v4 as uuid } from "uuid";

export function AddLessonProvider({ children }: any) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const { cards, updateCard, deleteCard, addCard, swapCards} = useAddCardsBuiler();
    const [errors, setErrors] = useState<LessonValidationErrors>();
    const [allErrors, setAllErrors] = useState<ErrorItem[]>([]);

    const saveLesson = async (): Promise<boolean> => {
        const normlizedCards = cardNormlize(cards);
        const lessonValidationResult = validateLesson(title, description, normlizedCards);

        if (!lessonValidationResult.ok) {
            setErrors(lessonValidationResult.errors);
            return false;
        }

        setErrors(undefined);

        const AddLessonRequestData: AddLessonRequest = {
            title: title,
            description: description,
            topic: "Language",
            fromLanguage: "en",
            toLanguage: "languageTo",
            cards: cardsAdapter(normlizedCards)
        };

        // await .saveLesson(AddLessonRequestData);
        return true;
    };

    function cardNormlize(card: CardInBuilder[]): CardInBuilder[] {
        if (card.length === 1 && card[0].term?.trim() === '' && card[0].definition?.trim() === '') return [];
        return card.filter(card => card.position !== 'End');
    }

    function cardsAdapter(cards: CardInBuilder[]): CardRequest[] {
        return cards.map(card => ({
            term: card.term, definition: card.definition
        }) as CardRequest);
    }

    useEffect(() => {
        setAllErrors(prev => {
            if (errors?.allErrors) {
                const errorItems: ErrorItem[] = errors.allErrors.map(msg => ({
                    id: uuid(),
                    message: msg
                }));
                return [...prev, ...errorItems];
            }
            return prev;
        });
    }, [errors?.allErrors]);

    const removeError = useCallback((id: string) => {
        setAllErrors(prev => prev.filter(error => error.id !== id));
    }, []);

    return (
        <AddLessonContext.Provider value={{ title, setTitle, description, saveLesson, setDescription, cards, updateCard, deleteCard, addCard, errors, setErrors, allErrors, removeError, swapCards }}>
            {children}
        </AddLessonContext.Provider>
    );
}
const AddLessonContext = createContext<AddLessonContextType | null>(null);

type AddLessonContextType = {
    title: string;
    setTitle: (v: string) => void;

    description: string;
    setDescription: (v: string) => void;

    cards: CardInBuilder[];
    updateCard: any;
    deleteCard: any;
    swapCards: any;
    addCard: any;

    errors: LessonValidationErrors | undefined;
    setErrors: React.Dispatch<React.SetStateAction<LessonValidationErrors | undefined>>;

    allErrors: ErrorItem[];
    removeError: (id: string) => void;

    saveLesson: () => Promise<boolean>;
};

export const useAddLessonBuild = () => {
    const ctx = useContext(AddLessonContext);

    if (!ctx) {
        throw new Error("useAddLessonBuild must be used within AddLessonProvider");
    }

    return ctx;
};