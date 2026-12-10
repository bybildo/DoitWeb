import type { SearchAddableCollectionsRequest, SearchAddableLessonRequest, SearchRequest, SearchWithLessonOrCollectionRequest } from "@api/dtos";
import { searchAddableCollectionsAsync, searchAddableLessonsAsync, searchCollectionsAsync, searchCollocationsAsync, searchLessonsAsync, searchMyCollectionsAsync, searchTagsAsync, searchTopicsAsync, searchUsersAsync } from "@api/searchApi";
import { useQuery } from "@tanstack/react-query";

const SEARCH_QUERY_OPTIONS = {
    staleTime: 30 * 1000,
    gcTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false
};

export const useSearchLessons = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "lessons", request],
        queryFn: () => searchLessonsAsync(request),
        enabled,
        ...SEARCH_QUERY_OPTIONS
    });
};

export const useSearchTopics = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "topics", request],
        queryFn: () => searchTopicsAsync(request),
        enabled,
        ...SEARCH_QUERY_OPTIONS
    });
};

export const useSearchTags = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "tags", request],
        queryFn: () => searchTagsAsync(request),
        enabled,
        ...SEARCH_QUERY_OPTIONS
    });
};

export const useSearchUsers = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "users", request],
        queryFn: () => searchUsersAsync(request),
        enabled,
        ...SEARCH_QUERY_OPTIONS
    });
};

export const useSearchCollocations = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "collocations", request],
        queryFn: () => searchCollocationsAsync(request),
        enabled,
        ...SEARCH_QUERY_OPTIONS
    });
};

export const useSearchCollections = (request: SearchRequest, enabled: boolean = true) => {
    return useQuery({
        queryKey: ["search", "collections", request],
        queryFn: () => searchCollectionsAsync(request),
        enabled,
        ...SEARCH_QUERY_OPTIONS
    });
};

export function useSearchMyCollections(searchRequest: SearchWithLessonOrCollectionRequest, enabled: boolean) {
    return useQuery({
        queryKey: ["search", "collections", searchRequest],
        queryFn: () => searchMyCollectionsAsync(searchRequest),
        enabled,
        ...SEARCH_QUERY_OPTIONS
    });
}

export function useSearchAddableCollecions(searchRequest: SearchAddableCollectionsRequest, enabled: boolean) {
    return useQuery({
        queryKey: ["search", "collections", searchRequest],
        queryFn: () => searchAddableCollectionsAsync(searchRequest),
        enabled,
        ...SEARCH_QUERY_OPTIONS
    });
}

export function useSearchAddableLessons(searchRequest: SearchAddableLessonRequest, enabled: boolean) {
    return useQuery({
        queryKey: ["search", "lessons", searchRequest],
        queryFn: () => searchAddableLessonsAsync(searchRequest),
        enabled,
        ...SEARCH_QUERY_OPTIONS
    });
}