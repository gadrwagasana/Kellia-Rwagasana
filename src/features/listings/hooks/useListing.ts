import { useQuery } from '@tanstack/react-query';
import { api } from '../../../lib/api';
import type { Listing } from '../types';

export function useListing(id?: string) {
  return useQuery({
    queryKey: ['listing', id],
    queryFn: () => api.get<Listing>(`/api/listings/${id}`),
    enabled: !!id,
  });
}
