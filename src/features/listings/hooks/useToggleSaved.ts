import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../../../lib/api';

export function useSavedIds() {
  return useQuery({
    queryKey: ['saved'],
    queryFn: () => api.get<number[]>('/api/saved'),
    initialData: [],
  });
}

export function useToggleSaved() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.post<number[]>(`/api/saved/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['saved'] });
      const previousSaved = queryClient.getQueryData<number[]>(['saved']) ?? [];
      const nextSaved = previousSaved.includes(id)
        ? previousSaved.filter((savedId) => savedId !== id)
        : [...previousSaved, id];

      queryClient.setQueryData(['saved'], nextSaved);
      return { previousSaved, nextSaved };
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(['saved'], context?.previousSaved ?? []);
      toast.error('Could not update saved listings');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['saved'] });
    },
  });
}
