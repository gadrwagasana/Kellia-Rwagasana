import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../../../lib/api';
import type { AdminStats, Booking, BookingFilters } from '../../../lib/api';
import type { Listing } from '../../listings';

export function useAdminStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => api.get<AdminStats>('/api/admin/stats'),
  });
}

export function usePendingListings() {
  return useQuery({
    queryKey: ['listings', 'pending'],
    queryFn: () => api.get<Listing[]>('/api/listings/pending'),
  });
}

function useModerationMutation(status: 'published' | 'rejected') {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.patch<Listing>(`/api/listings/${id}/status`, { status }),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['listings', 'pending'] });
      const previousListings = queryClient.getQueryData<Listing[]>(['listings', 'pending']) ?? [];
      queryClient.setQueryData(
        ['listings', 'pending'],
        previousListings.filter((listing) => listing.id !== id),
      );
      return { previousListings };
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(['listings', 'pending'], context?.previousListings ?? []);
      toast.error('Moderation action failed');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function useApprove() {
  return useModerationMutation('published');
}

export function useReject() {
  return useModerationMutation('rejected');
}

export function useAllBookings(filters: BookingFilters) {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  params.set('page', String(filters.page ?? 1));

  return useQuery({
    queryKey: ['bookings', 'all', filters],
    queryFn: () => api.get<Booking[]>(`/api/bookings/all?${params.toString()}`),
    placeholderData: keepPreviousData,
  });
}

export function useBanUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.post<void>(`/api/admin/users/${id}/ban`),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['listings'] }),
        queryClient.invalidateQueries({ queryKey: ['bookings'] }),
      ]);
      toast.success('User banned');
    },
  });
}
