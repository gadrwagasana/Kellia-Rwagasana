import { useQuery } from '@tanstack/react-query';
import { api } from '../../../lib/api';
import type { Listing } from '../types';

export function useListings() {
  return useQuery({
    queryKey: ['listings'],
    queryFn: () => api.get<Listing[]>('/api/listings'),
  });
}
