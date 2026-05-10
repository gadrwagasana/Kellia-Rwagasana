import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { useSavedIds, useToggleSaved } from './useToggleSaved';

export function useFavorites() {
  const { data: saved = [] } = useSavedIds();
  const toggleSaved = useToggleSaved();

  const isSaved = useCallback((id: number) => saved.includes(id), [saved]);

  const toggle = useCallback(
    (id: number, title: string) => {
      const nextSaved = !saved.includes(id);

      toggleSaved.mutate(id);
      toast.success(`${nextSaved ? 'Saved' : 'Removed'}: ${title}`);
    },
    [saved, toggleSaved],
  );

  return {
    toggle,
    count: saved.length,
    isSaved,
  };
}
