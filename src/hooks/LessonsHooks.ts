import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createLessonAsync, getMyLessonsShortListAsync} from "@api/lessonsApi";

export function useMyLessonShortListLoader(limit: number | null = null) {
    return useQuery({
        queryKey: ['lessons', 'shortList', limit],
        queryFn: () => getMyLessonsShortListAsync(limit),

        retry: false,                       // Кількість повторних спроб якщо сервер кидає помику
        staleTime: 0,                       // Скільки мілісекунд дані вважаються "свіжими". Infinity - до перезавантаження сторінки
        gcTime: 1000 * 60 * 10,             // Скільки мілісекунд зберігається кеш
        placeholderData: keepPreviousData,  // Заванатження кешу до повторного запиту 
        refetchOnWindowFocus: false,        // При переміщенні між вікнами не виконується повторний запит
        refetchOnReconnect: false,          // При повторному підключенні до інтернету не виконується повторний запит
    });
}

export function useCreateLesson(addError: (message: string) => void, onSuccess: () => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createLessonAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lessons', 'shortList'] });
            onSuccess();
        },

        onError: (error) => {
           addError(error.message);
        }
    });
}