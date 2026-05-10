import clsx from 'clsx';
import { useCallback, useMemo } from 'react';
import { FixedSizeList } from 'react-window';
import type { ListChildComponentProps } from 'react-window';
import { Spinner } from '../../../shared/components/Spinner';
import { useStore } from '../../../store/StoreContext';
import { ListingCard } from '../components/ListingCard';
import { SavedBadge } from '../components/SavedBadge';
import { SavedListings } from '../components/SavedListings';
import { SearchBar } from '../components/SearchBar';
import { useFavorites } from '../hooks/useFavorites';
import { useListings } from '../hooks/useListings';
import type { Listing } from '../types';

interface ListingRowData {
  listings: Listing[];
  isSaved: (id: number) => boolean;
  onToggleSave: (id: number, title: string) => void;
}

function ListingRow({ index, style, data }: ListChildComponentProps<ListingRowData>) {
  const columns = 3;
  const start = index * columns;
  const rowListings = data.listings.slice(start, start + columns);

  return (
    <div className="listings-page__virtual-row" style={style}>
      {rowListings.map((listing) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          saved={data.isSaved(listing.id)}
          onToggleSave={data.onToggleSave}
        />
      ))}
    </div>
  );
}

export function ListingsPage() {
  const listingsQuery = useListings();
  const {
    state: { filter },
    dispatch,
  } = useStore();
  const { count, isSaved, toggle } = useFavorites();
  const listings = listingsQuery.data ?? [];

  const filteredListings = useMemo(() => {
    const normalizedQuery = filter.query.trim().toLowerCase();

    return listings
      .filter((listing) => {
        return (
          listing.title.toLowerCase().includes(normalizedQuery) ||
          listing.location.toLowerCase().includes(normalizedQuery)
        );
      })
      .filter((listing) => (filter.savedOnly ? isSaved(listing.id) : true));
  }, [filter.query, filter.savedOnly, listings, isSaved]);

  const handleToggleSave = useCallback(
    (id: number, title: string) => {
      toggle(id, title);
    },
    [toggle],
  );

  const rowData = useMemo(
    () => ({
      listings: filteredListings,
      isSaved,
      onToggleSave: handleToggleSave,
    }),
    [filteredListings, handleToggleSave, isSaved],
  );

  const rowCount = Math.ceil(filteredListings.length / 3);

  return (
    <main className="listings-page">
      <header className="listings-page__header">
        <div>
          <p className="listings-page__eyebrow">Airbnb clone</p>
          <h1>Find your next stay</h1>
        </div>
        <SavedBadge count={count} />
      </header>

      <section className="listings-page__controls" aria-label="Listing filters">
        <SearchBar />
        <button
          className={clsx('saved-only-toggle', { 'saved-only-toggle--active': filter.savedOnly })}
          type="button"
          aria-pressed={filter.savedOnly}
          onClick={() => dispatch({ type: 'SET_FILTER', payload: { savedOnly: !filter.savedOnly } })}
        >
          Saved Only
        </button>
        <button className="clear-button" type="button" onClick={() => dispatch({ type: 'RESET' })}>
          Clear All
        </button>
      </section>

      <SavedListings />

      {listingsQuery.isLoading ? (
        <Spinner />
      ) : listingsQuery.isError ? (
        <section className="listings-page__empty" aria-live="polite">
          <h2>Could not load listings</h2>
          <p>{listingsQuery.error.message}</p>
          <button type="button" onClick={() => void listingsQuery.refetch()}>
            Retry
          </button>
        </section>
      ) : (
        <>
          {listingsQuery.isFetching && <p className="refreshing-indicator">Refreshing...</p>}
          <p className="listings-page__count">
            {filteredListings.length} {filteredListings.length === 1 ? 'result' : 'results'}
          </p>

          {filteredListings.length > 0 ? (
            <FixedSizeList
              className="listings-page__virtual-list"
              height={760}
              itemCount={rowCount}
              itemData={rowData}
              itemSize={500}
              overscanCount={1}
              width="100%"
            >
              {ListingRow}
            </FixedSizeList>
          ) : (
            <section className="listings-page__empty" aria-live="polite">
              <h2>No stays found</h2>
              <p>Try a different title, location, or saved filter.</p>
            </section>
          )}
        </>
      )}
    </main>
  );
}
