import { apiClient } from "./client";
import type { UpdateCardStatisticsRequest } from "./dtos";

export const updateCardStatisticsAsync = async (data: UpdateCardStatisticsRequest) => {
    const response = await apiClient.put(`/`, data);
    return response.data;
};