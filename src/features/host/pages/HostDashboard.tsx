import numeral from 'numeral';
import { Link } from 'react-router-dom';
import { Spinner } from '../../../shared/components/Spinner';
import { useDeleteListing } from '../hooks/useDeleteListing';
import { useHostBookings, useMyListings, useUpdateHostBookingStatus } from '../hooks/useMyListings';

export function HostDashboard() {
  const listingsQuery = useMyListings();
  const bookingsQuery = useHostBookings();
  const deleteListing = useDeleteListing();
  const updateBooking = useUpdateHostBookingStatus();
  const listings = listingsQuery.data ?? [];
  const bookings = bookingsQuery.data ?? [];
  const earnings = listings.reduce((sum, listing) => sum + (listing.earnings ?? 0), 0);
  const averageRating = listings.length ? listings.reduce((sum, listing) => sum + listing.rating, 0) / listings.length : 0;

  if (listingsQuery.isLoading) return <Spinner />;

  return (
    <main className="resource-page">
      <header className="resource-header">
        <div>
          <p className="listings-page__eyebrow">Host</p>
          <h1>Host dashboard</h1>
        </div>
        <Link to="/host/new">Create listing</Link>
      </header>
      <section className="stats-grid">
        <article>Total earnings: {numeral(earnings).format('$0,0')}</article>
        <article>Total bookings: {bookings.length}</article>
        <article>Average rating: {numeral(averageRating).format('0.00')}</article>
      </section>
      <h2>Your listings</h2>
      <section className="resource-grid">
        {listings.map((listing) => (
          <article className="resource-card" key={listing.id}>
            <img src={listing.img} alt={listing.title} />
            <h3>{listing.title}</h3>
            <p>{numeral(listing.price).format('$0')} night</p>
            <p>
              Status: <span className="status-pill">{listing.status ?? 'published'}</span>
            </p>
            <div className="action-row">
              <Link to={`/host/listings/${listing.id}/edit`}>Edit</Link>
              <Link to={`/listings/${listing.id}`}>View</Link>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Delete this listing?')) deleteListing.mutate(listing.id);
                }}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </section>
      <h2>Bookings</h2>
      <section className="resource-grid">
        {bookings.map((booking) => (
          <article className="resource-card" key={booking.id}>
            <h3>{booking.guestName}</h3>
            <p>{booking.listingTitle}</p>
            <p>
              {booking.checkIn} to {booking.checkOut}
            </p>
            <p>{booking.status}</p>
            {booking.status === 'pending' && (
              <div className="action-row">
                <button type="button" onClick={() => updateBooking.mutate({ id: booking.id, status: 'confirmed' })}>
                  Approve
                </button>
                <button type="button" onClick={() => updateBooking.mutate({ id: booking.id, status: 'cancelled' })}>
                  Decline
                </button>
              </div>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
