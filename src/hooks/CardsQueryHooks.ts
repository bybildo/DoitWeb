import { updateCardStatisticsAsync } from "@api/cardsApi";
import { useMutation } from "@tanstack/react-query";

export function useCardStatisticsUpdate() {
    return useMutation({
        mutationFn: updateCardStatisticsAsync,
    });
}