import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../../../lib/api';
import type { Booking } from '../../../lib/api';

export function useMyBookings() {
  return useQuery({
    queryKey: ['bookings', 'me'],
    queryFn: () => api.get<Booking[]>('/api/bookings/me'),
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.delete<void>(`/api/bookings/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['bookings', 'me'] });
      const previousBookings = queryClient.getQueryData<Booking[]>(['bookings', 'me']) ?? [];
      queryClient.setQueryData(
        ['bookings', 'me'],
        previousBookings.filter((booking) => booking.id !== id),
      );
      return { previousBookings };
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(['bookings', 'me'], context?.previousBookings ?? []);
      toast.error('Could not cancel booking');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] });
    },
  });
}
