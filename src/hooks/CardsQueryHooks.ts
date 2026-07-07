import { getCardsListAsync } from "@api/cardsApi";
import { useQuery } from "@tanstack/react-query";

export function useCardsShortListLoader(lessonId: string) {
    return useQuery({
        queryKey: ['cards', 'shortList', lessonId],
        queryFn: () => getCardsListAsync,

        enabled: !!lessonId,
        retry: false,                       
        staleTime: Infinity,                       
        gcTime: 1000 * 60 * 30,             
        refetchOnWindowFocus: false,       
        refetchOnReconnect: false,        
    });
}