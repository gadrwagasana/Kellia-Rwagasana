import { debounce } from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useStore } from '../../../store/StoreContext';

export function SearchBar() {
  const {
    state: {
      filter: { query },
    },
    dispatch,
  } = useStore();
  const [inputValue, setInputValue] = useState(query);
  const inputRef = useRef<HTMLInputElement>(null);

  const debouncedSetFilter = useMemo(
    () =>
      debounce((nextQuery: string) => {
        dispatch({ type: 'SET_FILTER', payload: { query: nextQuery } });
      }, 300),
    [dispatch],
  );

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setInputValue(query);
  }, [query]);

  useEffect(() => {
    return () => debouncedSetFilter.cancel();
  }, [debouncedSetFilter]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextQuery = event.target.value;

    setInputValue(nextQuery);
    debouncedSetFilter(nextQuery);
  };

  return (
    <label className="search-bar">
      <span>Search stays</span>
      <input
        ref={inputRef}
        type="search"
        value={inputValue}
        onChange={handleChange}
        placeholder="Search by title or location"
      />
    </label>
  );
}
