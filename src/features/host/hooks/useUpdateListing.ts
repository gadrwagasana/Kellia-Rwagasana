import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../lib/api';
import type { Listing } from '../../listings';
import type { ListingFormValues } from '../schemas/listing';

export function useUpdateListing(id: number) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (values: ListingFormValues) => api.put<Listing>(`/api/listings/${id}`, values),
    onMutate: async (values) => {
      await queryClient.cancelQueries({ queryKey: ['listing', String(id)] });
      const previousListing = queryClient.getQueryData<Listing>(['listing', String(id)]);
      queryClient.setQueryData(['listing', String(id)], { ...previousListing, ...values });
      return { previousListing };
    },
    onError: (_error, _values, context) => {
      queryClient.setQueryData(['listing', String(id)], context?.previousListing);
      toast.error('Could not update listing');
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['listings', 'mine'] });
      navigate('/host');
    },
  });
}
