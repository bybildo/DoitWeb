import { authorizeMeAsync, updateEmailAsync } from '@api/authApi';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useAuthCheck() {
  return useQuery({
    queryKey: ['users', 'me', 'auth'],
    queryFn: authorizeMeAsync,

    retry: false,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60 * 10,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    throwOnError: false
  });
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