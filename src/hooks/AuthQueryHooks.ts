import { authorizeMeAsync } from '@api/authApi';
import { useQuery } from '@tanstack/react-query';

export function useAuthCheck() {
  return useQuery({
    queryKey: ['auth'],
    queryFn: authorizeMeAsync,

    retry: false,                          
    staleTime: Infinity,                       
    gcTime: 1000 * 60 * 60 * 10,            
    refetchOnWindowFocus: false,       
    refetchOnReconnect: false,  
    throwOnError: false                
  });
}