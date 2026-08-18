import { useFavoriteLessonShortListLoader, useLatestLessonShortListLoader, useMyLessonDraftShortListLoader, useMyLessonShortListLoader } from "./LessonsQueryHooks";

export function useLessonListLoader() {
    const { data: userLessonsList } = useMyLessonShortListLoader(5);
    const { data: favoriteLessonsList } = useFavoriteLessonShortListLoader(5);
    const { data: latestLessonsList } = useLatestLessonShortListLoader(5);
    const { data: userLessonsDraftList } = useMyLessonDraftShortListLoader();

    return {
        userLessonsList, userLessonsDraftList, favoriteLessonsList, latestLessonsList
    };
}