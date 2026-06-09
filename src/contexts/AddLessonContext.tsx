import type { CardInBuilder } from "@app-types/CardInBuilder";
import Lesson from "@domain/models/Lesson";
import type { LessonValidationErrors } from "@domain/validators/AddLessonValidation.type";
import { validateLesson } from "@domain/validators/AddLessonValidator";
import { useAddCardsBuiler } from "@hooks/useAddCardsBuiler";
import { AddLessonManager } from "@infrastructure/AddLessonManager";
import { createContext, useContext, useState } from "react";

const AddLessonContext = createContext<any>(null);

export function AddLessonProvider({ children }: any) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const {cards, updateCard, deleteCard, addCard } = useAddCardsBuiler();
    const [errors, setErrors] = useState<LessonValidationErrors>();

    const addLessonManager = new AddLessonManager();
    const  saveLesson = async () : Promise<boolean> => {
        const normlizedCards = cardNormlize(cards);
        const lessonValidationResult = validateLesson(title, description, normlizedCards);

        if (!lessonValidationResult.ok){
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

    return (
        <AddLessonContext.Provider value={{ title, setTitle, description, saveLesson, setDescription, cards, updateCard, deleteCard, addCard, errors }}>
            {children}
        </AddLessonContext.Provider>
    );
}

export const useAddLessonBuild = () => useContext(AddLessonContext);