import { useParams } from 'react-router-dom';
import { Spinner } from '../../../shared/components/Spinner';
import { useListing } from '../../listings';
import { ListingForm } from '../components/ListingForm';
import { useUpdateListing } from '../hooks/useUpdateListing';

export function EditListingPage() {
  const { id } = useParams();
  const listingQuery = useListing(id);
  const updateListing = useUpdateListing(Number(id));

  if (listingQuery.isLoading) return <Spinner />;
  if (!listingQuery.data) return <main className="resource-page">Listing not found</main>;

  return (
    <main className="resource-page">
      <header className="resource-header">
        <p className="listings-page__eyebrow">Host</p>
        <h1>Edit listing</h1>
      </header>
      <ListingForm
        listing={listingQuery.data}
        onSubmit={(values) => updateListing.mutate(values)}
        submitting={updateListing.isPending}
      />
    </main>
  );
}
