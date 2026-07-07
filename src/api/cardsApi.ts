import { apiClient } from "./client";
import type { TeachingMethodsType } from "./dtos";

type ShortCardResponse = {
    id: string;
    term: string | null;
    definition: string | null;
}

export const getCardsListAsync = async () : Promise<ShortCardResponse[]> => {
    return (await apiClient.get('/cards')).data;
}

type UpdateCardStatisticsRequest = {
    cardId: string;
    methodType: TeachingMethodsType;
    isCorrect: boolean;
    timeSpent?: number;
    mistakesCount?: number;
};

export const updateCardStatisticsAsync = async (data: UpdateCardStatisticsRequest) => {
    const response = await apiClient.put(`/`, data);
    return response.data;
};