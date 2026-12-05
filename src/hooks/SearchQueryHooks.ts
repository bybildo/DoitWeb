import type { SearchRequest, SearchWithLessonOrCollectionRequest } from "@api/dtos";
import { searchCollocationsAsync, searchLessonsAsync, searchMyCollectionsAsync, searchTagsAsync, searchTopicsAsync, searchUsersAsync } from "@api/searchApi";
import { useQuery } from "@tanstack/react-query";

export const useSearchLessons = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "lessons", request],
        queryFn: () => searchLessonsAsync(request),
        enabled,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    });
};

export const useSearchTopics = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "topics", request],
        queryFn: () => searchTopicsAsync(request),
        enabled,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    });
};

export const useSearchTags = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "tags", request],
        queryFn: () => searchTagsAsync(request),
        enabled,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    });
};

export const useSearchUsers = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "users", request],
        queryFn: () => searchUsersAsync(request),
        enabled,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    });
};

export const useSearchCollocations = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "collocations", request],
        queryFn: () => searchCollocationsAsync(request),
        enabled,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    });
};

export function useSearchMyCollections(searchRequest: SearchWithLessonOrCollectionRequest, enabled: boolean) {
    return useQuery({
        queryKey: ["search", "collections", searchRequest],
        queryFn: () => searchMyCollectionsAsync(searchRequest),
        enabled,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    });
}