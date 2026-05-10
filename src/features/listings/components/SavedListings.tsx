import { Transition } from '@headlessui/react';
import numeral from 'numeral';
import { useListings } from '../hooks/useListings';
import { useSavedIds } from '../hooks/useToggleSaved';

export function SavedListings() {
  const { data: listings = [] } = useListings();
  const { data: saved = [] } = useSavedIds();
  const savedListings = listings.filter((listing) => saved.includes(listing.id));

  return (
    <Transition
      show={savedListings.length > 0}
      enter="saved-panel--enter"
      enterFrom="saved-panel--enter-from"
      enterTo="saved-panel--enter-to"
      leave="saved-panel--leave"
      leaveFrom="saved-panel--leave-from"
      leaveTo="saved-panel--leave-to"
    >
      <aside className="saved-panel" aria-label="Saved listings">
        <h2>Saved stays</h2>
        <ul>
          {savedListings.map((listing) => (
            <li key={listing.id}>
              <strong>{listing.title}</strong>
              <span>{listing.location}</span>
              <span>{numeral(listing.price).format('$0')} night</span>
            </li>
          ))}
        </ul>
      </aside>
    </Transition>
  );
}
