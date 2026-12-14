import { authorizeMeAsync, updateEmailAsync } from '@api/authApi';
import type { EntryUserInfoResponse } from '@api/dtos';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const AUTH_QUERY_KEY = ['users', 'me', 'auth'] as const;

export function useAuthCheck() {
  return useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: authorizeMeAsync,

    retry: false,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 60 * 10,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    throwOnError: false,
  });
}

export function useInvalidateAuth() {
  const queryClient = useQueryClient();

  return () => {
    if (queryClient.isFetching({ queryKey: AUTH_QUERY_KEY }) > 0) return;

    queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
  };
}

export function useUpdateEmail(addError: (error: string) => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateEmailAsync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', 'me'] });
    },
    onError: (error) => {
      addError(error.message);
    }
  });
}