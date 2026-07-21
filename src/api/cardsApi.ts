import { apiClient } from "./client";
import type { UpdateCardStatisticsRequest } from "./dtos";

export const updateCardStatisticsAsync = async (data: UpdateCardStatisticsRequest)  : Promise<boolean> => {
    const response = await apiClient.patch(`/statistics`, data);
    return response.data;
};