import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../../../lib/api';
import type { Listing } from '../../listings';

export function useDeleteListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.delete<void>(`/api/listings/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['listings', 'mine'] });
      const previousListings = queryClient.getQueryData<Listing[]>(['listings', 'mine']) ?? [];
      queryClient.setQueryData(
        ['listings', 'mine'],
        previousListings.filter((listing) => listing.id !== id),
      );
      return { previousListings };
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(['listings', 'mine'], context?.previousListings ?? []);
      toast.error('Could not delete listing');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['listings', 'mine'] });
    },
  });
}
