import { apiClient } from "./client";
import type { TopicResponse } from "./dtos";

export const getTopicsBySearchAsync = async (text: string, limit: number | null = 3) : Promise<string[]> => {
    const response = await apiClient.get<TopicResponse[]>(`/topics/search`, {params: {text, limit}});
    return response.data.map(topic => topic.text);
};

export const getLanguagesCodeAsync = async () : Promise<string[]> => {
    const response = await apiClient.get<string[]>(`/topics/languagesList`);
    return response.data;
}