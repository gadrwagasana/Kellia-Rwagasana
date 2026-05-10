import { ListingForm } from '../components/ListingForm';
import { useCreateListing } from '../hooks/useCreateListing';

export function CreateListingPage() {
  const createListing = useCreateListing();

  return (
    <main className="resource-page">
      <header className="resource-header">
        <p className="listings-page__eyebrow">Host</p>
        <h1>Create listing</h1>
      </header>
      <ListingForm onSubmit={(values) => createListing.mutate(values)} submitting={createListing.isPending} />
    </main>
  );
}
