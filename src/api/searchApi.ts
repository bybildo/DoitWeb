import { apiClient } from "./client";
import type { CardForSearchResponse, LessonsShortListResponse, SearchRequest, SearchShortCollectionResponse, SearchWithLessonOrCollectionRequest, ShortUserInfoResponse, TagSearchResponse, TopicSearchResponse } from "./dtos";

export const searchLessonsAsync = async (request: SearchRequest): Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/search/lesson`, {params: request});
    return response.data;
};

export const searchTopicsAsync = async (request: SearchRequest): Promise<TopicSearchResponse[]> => {
    const response = await apiClient.get<TopicSearchResponse[]>(`/search/topic`, {params: request});
    return response.data;
};

export const searchTagsAsync = async (request: SearchRequest): Promise<TagSearchResponse[]> => {
    const response = await apiClient.get<TagSearchResponse[]>(`/search/tag`, {params: request});
    return response.data;
};

export const searchUsersAsync = async (request: SearchRequest): Promise<ShortUserInfoResponse[]> => {
    const response = await apiClient.get<ShortUserInfoResponse[]>(`/search/user`, {params: request});
    return response.data;
};

export const searchCollocationsAsync = async (request: SearchRequest): Promise<CardForSearchResponse[]> => {
    const response = await apiClient.get<CardForSearchResponse[]>(`/search/collocation`, {params: request});
    return response.data;
};

export const searchMyCollectionsAsync = async (params: SearchWithLessonOrCollectionRequest): Promise<SearchShortCollectionResponse[]> => {
    const response = await apiClient.get<SearchShortCollectionResponse[]>('/search/myCollection', { params });
    return response.data;
};
    