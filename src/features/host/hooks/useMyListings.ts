import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../../../lib/api';
import type { Booking } from '../../../lib/api';
import type { Listing } from '../../listings';

export function useMyListings() {
  return useQuery({
    queryKey: ['listings', 'mine'],
    queryFn: () => api.get<Listing[]>('/api/listings/mine'),
  });
}

export function useHostBookings() {
  return useQuery({
    queryKey: ['bookings', 'host'],
    queryFn: () => api.get<Booking[]>('/api/bookings/host'),
  });
}

export function useUpdateHostBookingStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: Booking['status'] }) =>
      api.patch<Booking>(`/api/bookings/${id}/status`, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['bookings', 'host'] });
      const previousBookings = queryClient.getQueryData<Booking[]>(['bookings', 'host']) ?? [];
      queryClient.setQueryData(
        ['bookings', 'host'],
        previousBookings.map((booking) => (booking.id === id ? { ...booking, status } : booking)),
      );
      return { previousBookings };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(['bookings', 'host'], context?.previousBookings ?? []);
      toast.error('Could not update booking');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['bookings', 'host'] });
    },
  });
}
