import { useEffect, useState } from "react";
import {getLessonsShortList} from "@api/lessonsApi";
import type { LessonsShortListResponse } from "@api/dtos";

export function useLessonLoader() {
    const [isLoading, setLoading] = useState(true);
    const [errorMessages, setErrorMessages] = useState<string[]>([]);
    const [userLessonsList, setUserLessons] = useState<LessonsShortListResponse[]>([]);

    useEffect(() => {
        async function LoadLessonsList() {
            setLoading(true);
            try {
                const userlessons = await getLessonsShortList("123e4567-e89b-12d3-a456-426614174000");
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