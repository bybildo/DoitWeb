import { getAchievements } from "@api/achivementApi";
import { useQuery } from "@tanstack/react-query";

export function useAchievementsLoader(enabled: boolean = true) {
    return useQuery({
        queryKey: ['achievements'],
        queryFn: getAchievements,

        enabled,
        retry: false,
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}