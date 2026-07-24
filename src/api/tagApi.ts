import { apiClient } from "./client";
import type { TagResponse } from "./dtos";

export const getTagsBySearchAsync = async (text: string, limit: number | null = 3) : Promise<string[]> => {
    const response = await apiClient.get<TagResponse[]>(`/tags/search`, {params: {text, limit}});
    return response.data.map(tag => tag.text);
};