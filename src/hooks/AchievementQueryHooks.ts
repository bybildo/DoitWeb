import { getAchievements, unlockAchievement } from "@api/achivementApi";
import type { AchievementCodeType } from "@api/dtos";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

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

const unlockedInSession = new Set<AchievementCodeType>();

export function useUnlockAchievementMutation() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: unlockAchievement,
        retry: false,
        onSuccess: (_data, code) => {
            unlockedInSession.add(code);
            queryClient.invalidateQueries({ queryKey: ['achievements'] });
        },
    });

    const unlock = (code: AchievementCodeType) => {
        if (unlockedInSession.has(code) || mutation.isPending) {
            return;
        }

        mutation.mutate(code);
    };

    return {
        ...mutation,
        unlock,
    };
}