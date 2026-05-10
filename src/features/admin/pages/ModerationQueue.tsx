import numeral from 'numeral';
import { Spinner } from '../../../shared/components/Spinner';
import { useApprove, usePendingListings, useReject } from '../hooks/useAdmin';

export function ModerationQueue() {
  const pendingQuery = usePendingListings();
  const approve = useApprove();
  const reject = useReject();

  if (pendingQuery.isLoading) return <Spinner />;

  return (
    <main className="resource-page">
      <header className="resource-header">
        <p className="listings-page__eyebrow">Admin</p>
        <h1>Moderation queue</h1>
      </header>
      <section className="resource-grid">
        {(pendingQuery.data ?? []).map((listing) => (
          <article className="resource-card" key={listing.id}>
            <img src={listing.img} alt={listing.title} />
            <h2>{listing.title}</h2>
            <p>{listing.description}</p>
            <p>{listing.hostName}</p>
            <strong>{numeral(listing.price).format('$0')} night</strong>
            <div className="action-row">
              <button type="button" onClick={() => approve.mutate(listing.id)}>
                Approve
              </button>
              <button type="button" onClick={() => reject.mutate(listing.id)}>
                Reject
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
