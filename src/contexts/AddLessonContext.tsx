import type { CardInBuilder } from "@app-types/CardInBuilder";
import type { ErrorItem } from "@app-types/errorItem";
import Lesson from "@domain/models/Lesson";
import type { LessonValidationErrors } from "@domain/validators/AddLessonValidation.type";
import { validateLesson } from "@domain/validators/AddLessonValidator";
import { useAddCardsBuiler } from "@hooks/useAddCardsBuiler";
import { AddLessonManager } from "@infrastructure/AddLessonManager";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { v4 as uuid } from "uuid";

const AddLessonContext = createContext<any>(null);

export function AddLessonProvider({ children }: any) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const { cards, updateCard, deleteCard, addCard } = useAddCardsBuiler();
    const [errors, setErrors] = useState<LessonValidationErrors>();
    const [allErrors, setAllErrors] = useState<ErrorItem[]>([]);

    const addLessonManager = new AddLessonManager();
    const saveLesson = async (): Promise<boolean> => {
        const normlizedCards = cardNormlize(cards);
        const lessonValidationResult = validateLesson(title, description, normlizedCards);

        if (!lessonValidationResult.ok) {
            setErrors(lessonValidationResult.errors);
            return false;
        }

        setErrors(undefined);
        await addLessonManager.save(new Lesson(title, description, normlizedCards));
        return true;
    };

    function cardNormlize(card: CardInBuilder[]): CardInBuilder[] {
        if (card.length === 1 && card[0].term?.trim() === '' && card[0].definition?.trim() === '') return [];
        return card.filter(card => card.position !== 'End');
    }

    useEffect(() => {
        setAllErrors(prev => {
            if (errors?.allErrors) {
                const errorItems : ErrorItem[] = errors.allErrors.map(msg => ({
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
        <AddLessonContext.Provider value={{ title, setTitle, description, saveLesson, setDescription, cards, updateCard, deleteCard, addCard, errors, allErrors, removeError }}>
            {children}
        </AddLessonContext.Provider>
    );
}

export const useAddLessonBuild = () => useContext(AddLessonContext);