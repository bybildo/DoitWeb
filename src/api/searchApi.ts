import { apiClient } from "./client";
import type { AddableLessonShortListResponse, CardForSearchResponse, LessonsShortListResponse, SearchAddableCollectionsRequest, SearchAddableLessonRequest, SearchRequest, SearchShortCollectionResponse, SearchWithLessonOrCollectionRequest, ShortCollectionResponse, ShortUserInfoResponse, TagSearchResponse, TopicSearchResponse } from "./dtos";

export const searchLessonsAsync = async (request: SearchRequest): Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/search/lesson`, { params: request });
    return response.data;
};

export const searchTopicsAsync = async (request: SearchRequest): Promise<TopicSearchResponse[]> => {
    const response = await apiClient.get<TopicSearchResponse[]>(`/search/topic`, { params: request });
    return response.data;
};

export const searchTagsAsync = async (request: SearchRequest): Promise<TagSearchResponse[]> => {
    const response = await apiClient.get<TagSearchResponse[]>(`/search/tag`, { params: request });
    return response.data;
};

export const searchUsersAsync = async (request: SearchRequest): Promise<ShortUserInfoResponse[]> => {
    const response = await apiClient.get<ShortUserInfoResponse[]>(`/search/user`, { params: request });
    return response.data;
};

export const searchCollocationsAsync = async (request: SearchRequest): Promise<CardForSearchResponse[]> => {
    const response = await apiClient.get<CardForSearchResponse[]>(`/search/collocation`, { params: request });
    return response.data;
};

export const searchCollectionsAsync = async (request: SearchRequest): Promise<ShortCollectionResponse[]> => {
    const response = await apiClient.get<ShortCollectionResponse[]>(`/search/collection`, { params: request });
    return response.data;
};

export const searchMyCollectionsAsync = async (params: SearchWithLessonOrCollectionRequest): Promise<SearchShortCollectionResponse[]> => {
    const response = await apiClient.get<SearchShortCollectionResponse[]>('/search/myCollection', { params });
    return response.data;
};

export const searchAddableCollectionsAsync = async (params: SearchAddableCollectionsRequest): Promise<SearchShortCollectionResponse[]> => {
    const response = await apiClient.get<SearchShortCollectionResponse[]>('/search/addableToCollection/collection', { params });
    return response.data;
}

export const searchAddableLessonsAsync = async (params: SearchAddableLessonRequest): Promise<AddableLessonShortListResponse[]> => {
    const response = await apiClient.get<AddableLessonShortListResponse[]>('/search/addableToCollection/lesson', { params });
    return response.data;
}