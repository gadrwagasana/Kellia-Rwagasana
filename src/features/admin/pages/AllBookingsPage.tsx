import { useState } from 'react';
import numeral from 'numeral';
import { Spinner } from '../../../shared/components/Spinner';
import { useAllBookings } from '../hooks/useAdmin';

export function AllBookingsPage() {
  const [status, setStatus] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const bookingsQuery = useAllBookings({ status, from, to, page });

  return (
    <main className="resource-page">
      <header className="resource-header">
        <p className="listings-page__eyebrow">Admin</p>
        <h1>All bookings</h1>
      </header>
      <section className="filter-row">
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        <input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
      </section>
      {bookingsQuery.isLoading ? (
        <Spinner />
      ) : (
        <section className="resource-grid">
          {(bookingsQuery.data ?? []).map((booking) => (
            <article className="resource-card" key={booking.id}>
              <h2>{booking.listingTitle}</h2>
              <p>{booking.guestName}</p>
              <p>
                {booking.checkIn} to {booking.checkOut}
              </p>
              <p>{booking.status}</p>
              <strong>{numeral(booking.totalPrice).format('$0,0')}</strong>
            </article>
          ))}
        </section>
      )}
      <div className="action-row">
        <button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>
          Previous
        </button>
        <span>Page {page}</span>
        <button type="button" onClick={() => setPage((current) => current + 1)}>
          Next
        </button>
      </div>
    </main>
  );
}
