import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { copyLessonAsync, createLessonAsync, createLessonDraftAsync, deleteLessonAsync, deleteLessonDraftAsync, getAllPopularShortListAsync, getCardsListAsync, getFavoriteLessonsShortListAsync, getFsrsCardsListAsync, getLatestLessonsShortListAsync, getLessonAsync, getLessonDraftAsync, getMyLessonsDraftShortListAsync, getMyLessonsShortListAsync, getPrivacySettings, getUserLessonShortListAsync, getWeekPopularShortListAsync, updateCardsAudioAsync, updateFavorite, updateFsrsCardStatisticsAsync, updateUserLessonSettings, updateLessonAsync, updateLessonImageAsync, updateLessonPassword, updateUserAccess } from "@api/lessonsApi";
import { updateCardStatisticsAsync } from "@api/lessonsApi";
import { t } from "i18next";
import { UploadCardsImages } from "@api/imageApi";
import type { GetFsrsCardsRequest, GetUserShortListRequest, UpdateLessonPasswordRequest, UpdateUserAccessRequest } from "@api/dtos";

export function useMyLessonShortListLoader(limit: number | null = null) {
    return useQuery({
        queryKey: ['lessons', 'shortList', 'my', limit],
        queryFn: () => getMyLessonsShortListAsync(limit),

        retry: false,                       // Кількість повторних спроб якщо сервер кидає помику
        staleTime: 1000 * 60 * 5,           // Скільки мілісекунд дані вважаються "свіжими". Infinity - до перезавантаження сторінки
        gcTime: 1000 * 60 * 10,             // Скільки мілісекунд зберігається кеш
        placeholderData: keepPreviousData,  // Заванатження кешу до повторного запиту 
        refetchOnWindowFocus: false,        // При переміщенні між вікнами не виконується повторний запит
        refetchOnReconnect: false,          // При повторному підключенні до інтернету не виконується повторний запит
    });
}

export function useMyLessonDraftShortListLoader(limit: number | null = null) {
    return useQuery({
        queryKey: ['lessons', 'shortList', 'draft', limit],
        queryFn: () => getMyLessonsDraftShortListAsync(limit),

        retry: false,
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 10,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useProfileShortListLoader(request: GetUserShortListRequest, enabled: boolean = true) {
    return useQuery({
        queryKey: ['lessons', 'shortList', request],
        queryFn: () => getUserLessonShortListAsync(request),

        retry: false,
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        enabled,
    });
}

export function useFavoriteLessonShortListLoader(limit: number | null = null) {
    return useQuery({
        queryKey: ['lessons', 'shortList', 'favorite', limit],
        queryFn: () => getFavoriteLessonsShortListAsync(limit),

        retry: false,
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useLatestLessonShortListLoader(limit: number | null = null) {
    return useQuery({
        queryKey: ['lessons', 'shortList', 'latest', limit],
        queryFn: () => getLatestLessonsShortListAsync(limit),

        retry: false,
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useAllPopularLessonsShortListLoader(limit: number | null = null) {
    return useQuery({
        queryKey: ['lessons', 'shortList', 'allPopular', limit],
        queryFn: () => getAllPopularShortListAsync(limit),

        retry: false,
        staleTime: 1000 * 60 * 10,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useWeekPopularLessonsShortListLoader(limit: number | null = null) {
    return useQuery({
        queryKey: ['lessons', 'shortList', 'weekPopular', limit],
        queryFn: () => getWeekPopularShortListAsync(limit),

        retry: false,
        staleTime: 1000 * 60 * 10,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useCreateLesson(addError: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createLessonAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lessons', 'shortList'] });
            queryClient.invalidateQueries({ queryKey: ["search", "lessons"], });
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useUpdateLesson(id: string, addError: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateLessonAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lessons', 'shortList'] });
            queryClient.invalidateQueries({ queryKey: ['lessons', id] });
            queryClient.invalidateQueries({ queryKey: ["search", "lessons"], });
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useDeleteLesson(id: string, addError: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteLessonAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lessons', 'shortList'] });
            queryClient.invalidateQueries({ queryKey: ['lessons', id] });
            queryClient.invalidateQueries({ queryKey: ["search", "lessons"], });
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useUpdateLessonImage(addError: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateLessonImageAsync,

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ['lessons', 'shortList'],
            });

            queryClient.invalidateQueries({
                queryKey: ['lessons', variables.lessonId],
            });

            queryClient.invalidateQueries({ queryKey: ["search", "lessons"], });
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useUpdateCardsAudio(addError: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateCardsAudioAsync,

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['lessons', variables.lessonId] });
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useLessonsLoader(id: string, enabled: boolean = true) {
    return useQuery({
        queryKey: ['lessons', id],
        queryFn: () => getLessonAsync(id),

        enabled: !!id && enabled,
        retry: false,
        staleTime: Infinity,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useCardsListLoader(lessonId: string) {
    return useQuery({
        queryKey: ['cards', lessonId],
        queryFn: () => getCardsListAsync(lessonId),

        enabled: !!lessonId,
        retry: false,
        staleTime: Infinity,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useFsrsCardsListLoader(request: GetFsrsCardsRequest) {
    return useQuery({
        queryKey: ["fsrs-cards", request.contentId],
        queryFn: () => getFsrsCardsListAsync(request),

        enabled: !!request.contentId,
        retry: false,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useCardStatisticsUpdate(contentId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateCardStatisticsAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cards', contentId] });
            queryClient.invalidateQueries({ queryKey: ['lessons', contentId] });
            queryClient.invalidateQueries({ queryKey: ['lessons', 'shortList'] });
            queryClient.invalidateQueries({ queryKey: ['fsrs-cards'] });
            queryClient.invalidateQueries({ queryKey: ['collections'] });
            queryClient.invalidateQueries({ queryKey: ['search', 'lessons'] });
            queryClient.invalidateQueries({ queryKey: ['search', 'collections'] });
        },
    });
}

export function useFsrsCardStatisticsUpdate(lessonId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateFsrsCardStatisticsAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['lessons', lessonId],
            });

            queryClient.invalidateQueries({
                queryKey: ['lessons', 'shortList'],
            });
        },
    });
}

export function useCreateLessonDraft(id: string, addError: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createLessonDraftAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lessons', 'shortList', 'draft'] });
            queryClient.invalidateQueries({ queryKey: ['lessonsDrafts', id] });
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useLessonsDraftLoader(id: string, enabled: boolean) {
    return useQuery({
        queryKey: ['lessonsDrafts', id],
        queryFn: () => getLessonDraftAsync(id),

        staleTime: 1000 * 60 * 5,
        gcTime: 0,

        enabled: enabled,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useDeleteLessonsDraft(id: string, addError: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => deleteLessonDraftAsync(id),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['lessons', 'shortList', 'draft'],
            });

            queryClient.removeQueries({
                queryKey: ['lessonsDrafts', id],
            });
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useCopyLesson(addError: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: copyLessonAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['lessons', 'shortList'],
            });

            queryClient.invalidateQueries({ queryKey: ["search", "lessons"], });
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useUploadCardsImages(addError: (message: string) => void) {
    return useMutation({
        mutationFn: UploadCardsImages,
        onError: (error) => {
            addError(t("AddLesson.Errors.UploadImageError"));
            console.error("Error loading images", error);
        }
    });
}

export function useDeadlineUpdate(lessonId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateUserLessonSettings,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['lessons', lessonId],
            });
        },
    });
}

export function useFavoriteUpdate(lessonId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateFavorite,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['lessons', 'shortList', lessonId],
            });

            queryClient.invalidateQueries({
                queryKey: ['lessons', lessonId],
            });
        },
    });
}

export function usePrivacySettingsLoader(lessonId?: string, enabled: boolean = true) {
    return useQuery({
        queryKey: ['lessons', lessonId, 'privacySettings'],
        queryFn: () => getPrivacySettings(lessonId!),
        enabled: !!enabled,
        retry: false,
        staleTime: 0,
        gcTime: 0,
    });
}

export function useUpdateUserAccess(lessonId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (request: UpdateUserAccessRequest) => updateUserAccess(lessonId, request),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['lessons', lessonId, 'privacySettings'],
            });
        },
    });
}

export function useUpdateLessonPassword(lessonId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (request: UpdateLessonPasswordRequest) => updateLessonPassword(lessonId, request),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['lessons', lessonId, 'privacySettings'],
            });
        },
    });
}