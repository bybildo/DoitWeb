import { apiClient } from "./client";
import type { AchievementCodeType, UnclockAchievementRequest, UserAchievementResponse } from "./dtos";

export const getAchievements = async (): Promise<UserAchievementResponse[]> => {
    const response = await apiClient.get("/achievements", {params: {isSecret: false} });
    return response.data;
};

export const unlockAchievement = async (code: AchievementCodeType): Promise<void> => {
    const payload: UnclockAchievementRequest = { code };
    await apiClient.post("/achievements/unlock", payload);
};