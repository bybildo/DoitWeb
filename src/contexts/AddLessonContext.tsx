import Lesson from "@domain/Lesson";
import { useAddCardsBuiler } from "@hooks/useAddCardsBuiler";
import { AddLessonManager } from "@infrastructure/AddLessonManager";
import { createContext, useContext, useState } from "react";

const AddLessonContext = createContext<any>(null);

export function AddLessonProvider({ children }: any) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const { cards, updateCard, deleteCard, addCard } = useAddCardsBuiler();

    const addLessonManager = new AddLessonManager();
    const SaveLesson = async () => {
        await addLessonManager.save(new Lesson(title, description, cards));
    };

    return (
        <AddLessonContext.Provider value={{ title, setTitle, description, SaveLesson, setDescription, cards, updateCard, deleteCard, addCard }}>
            {children}
        </AddLessonContext.Provider>
    );
}

export const useAddLessonBuild = () => useContext(AddLessonContext);