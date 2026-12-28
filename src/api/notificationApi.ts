import { apiClient } from "./client";
import type { GetMyNotificationRequest, NotificationResponse } from "./dtos";

export const getNotifications = async (data: GetMyNotificationRequest): Promise<NotificationResponse[]> => {
    const response = await apiClient.get("/notifications", { params: data });
    return response.data;
};

export const markNotificationAsRead = async (id: number): Promise<void> => {
    await apiClient.patch(`/notifications/${id}/read`);
};

export const deleteNotification = async (id: number): Promise<void> => {
    await apiClient.delete(`/notifications/${id}`);
};