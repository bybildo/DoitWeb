import type Lesson from "@domain/models/Lesson";
import type LessonOnList from "@domain/models/LessonOnList";
import { AddLessonManager } from "@infrastructure/AddLessonManager";
import { useEffect, useState } from "react";

export function useLessonLoader() {
    const lessonManager = new AddLessonManager();
    const [isLoading, setLoading] = useState(true);
    const [errorMessages, setErrorMessages] = useState<string[]>([]);
    const [userLessonsList, setUserLessons] = useState<LessonOnList[]>([]);

    useEffect(() => {
        async function LoadLessonsList() {
            setLoading(true);
            try {
                const userlessons = await lessonManager.loadLessonsList();
                setUserLessons(userlessons);
            } catch (error : any) {
                setErrorMessages(prev => [...prev, error.message]);
            } finally {
                setLoading(false);
            }
        }

        LoadLessonsList();
    }, []);

    return { isLoading, errorMessages, userLessonsList };
}