import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../lib/api';
import type { Listing } from '../../listings';
import type { ListingFormValues } from '../schemas/listing';

export function useCreateListing() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (values: ListingFormValues) => api.post<Listing>('/api/listings', values),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['listings'] }),
        queryClient.invalidateQueries({ queryKey: ['listings', 'mine'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] }),
      ]);
      toast.success('Listing created and published');
      navigate('/host');
    },
  });
}
