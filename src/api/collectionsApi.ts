import { apiClient } from './client';
import type { AddCollectionRequest, CollectionResponse, PaginationRequest, PrivacySettingsResponse, SearchRequest, SetPrivacyCollectionRequest, ShortCollectionResponse, UpdateCollectionItemRequest } from './dtos';

export const addCollectionAsync = async (data: AddCollectionRequest): Promise<string> => {
    const response = await apiClient.post<string>('/collection', data);
    return response.data;
};

export const copyCollectionAsync = async (collectionId: string): Promise<string> => {
    const response = await apiClient.post<string>(`/collection/copy/${collectionId}`);
    return response.data;
};

export const removeCollectionAsync = async (collectionId: string): Promise<void> => {
    await apiClient.delete(`/collection/${collectionId}`);
};

export const addToCollectionAsync = async (data: UpdateCollectionItemRequest): Promise<string> => {
    const response = await apiClient.post<string>('/collection/items', data);
    return response.data;
};

export const removeFromCollectionAsync = async (data: UpdateCollectionItemRequest): Promise<void> => {
    await apiClient.delete('/collection/items', { data });
};

export const getCollectionAsync = async (collectionId: string): Promise<CollectionResponse> => {
    const response = await apiClient.get<CollectionResponse>(`/collection/${collectionId}`);
    return response.data;
};

export const getCollectionAccessAsync = async (collectionId: string): Promise<PrivacySettingsResponse> => {
    const response = await apiClient.get<PrivacySettingsResponse>(`/collection/${collectionId}/access`);
    return response.data;
};

export const setCollectionAccessAsync = async (data: SetPrivacyCollectionRequest): Promise<void> => {
    await apiClient.put('/collection/access', data);
};

export const getMyCollectionsAsync = async (params: PaginationRequest): Promise<ShortCollectionResponse[]> => {
    const response = await apiClient.get<ShortCollectionResponse[]>('/collection/my', { params });
    return response.data;
};

export const getLastOpenCollectionsAsync = async (params: PaginationRequest): Promise<ShortCollectionResponse[]> => {
    const response = await apiClient.get<ShortCollectionResponse[]>('/collection/lastOpened', { params });
    return response.data;
};

export const getUserCollectionsAsync = async (fromUserId: string, params: SearchRequest): Promise<ShortCollectionResponse[]> => {
    const response = await apiClient.get<ShortCollectionResponse[]>(`/collection/user/${fromUserId}`, { params });
    return response.data;
};

export const getCollectionsBySearchAsync = async (params: SearchRequest): Promise<ShortCollectionResponse[]> => {
    const response = await apiClient.get<ShortCollectionResponse[]>('/collection/search', { params });
    return response.data;
};

export const getMyCollectionsBySearchAsync = async (params: SearchRequest): Promise<ShortCollectionResponse[]> => {
    const response = await apiClient.get<ShortCollectionResponse[]>('/collection/searchMy', { params });
    return response.data;
};

export const getOpenCollectionsBySearchAsync = async (params: SearchRequest): Promise<ShortCollectionResponse[]> => {
    const response = await apiClient.get<ShortCollectionResponse[]>('/collection/searchOpen', { params });
    return response.data;
};
