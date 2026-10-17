import type { PaginationRequest } from "@api/dtos";
import { useMyCollectionsLoader } from "./CollectionQueryHooks";
import { useAllPopularLessonsShortListLoader, useFavoriteLessonShortListLoader, useLatestLessonShortListLoader, useMyLessonDraftShortListLoader, useMyLessonShortListLoader, useWeekPopularLessonsShortListLoader } from "./LessonsQueryHooks";

export function useLessonListLoader() {
    const { data: userLessonsList } = useMyLessonShortListLoader(5);
    const { data: favoriteLessonsList } = useFavoriteLessonShortListLoader(5);
    const { data: latestLessonsList } = useLatestLessonShortListLoader(5);
    const {data: allPopularLessonsList} = useAllPopularLessonsShortListLoader(5);
    const {data: weekPopularLessonsList} = useWeekPopularLessonsShortListLoader(5);
    const { data: userLessonsDraftList } = useMyLessonDraftShortListLoader();
    const {data: userCollectionList} = useMyCollectionsLoader({take: 5, skip: 0} as PaginationRequest);

    return {
        userLessonsList, userLessonsDraftList, favoriteLessonsList, latestLessonsList, allPopularLessonsList, weekPopularLessonsList, userCollectionList
    };
}