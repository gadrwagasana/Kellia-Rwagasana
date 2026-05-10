import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../lib/api';
import type { Booking } from '../../../lib/api';
import type { BookingDraft } from '../schemas/booking';

export function useCreateBooking(listingId: number) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (draft: BookingDraft & { totalPrice: number }) =>
      api.post<Booking>('/api/bookings', {
        ...draft,
        guestName: draft.name,
        guestEmail: draft.email,
        listingId,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['bookings'] }),
        queryClient.invalidateQueries({ queryKey: ['listing', String(listingId)] }),
      ]);
      toast.success('Booking confirmed');
      navigate('/bookings');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
