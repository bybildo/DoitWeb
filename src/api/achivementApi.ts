import { apiClient } from "./client";
import type { UserAchievementResponse } from "./dtos";

export const getAchievements = async (): Promise<UserAchievementResponse[]> => {
    const response = await apiClient.get("/achievements", {params: {isSecret: false} });
    return response.data;
};