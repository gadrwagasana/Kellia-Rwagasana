import numeral from 'numeral';
import { Spinner } from '../../../shared/components/Spinner';
import { useCancelBooking, useMyBookings } from '../hooks/useMyBookings';

export function MyBookingsPage() {
  const bookingsQuery = useMyBookings();
  const cancelBooking = useCancelBooking();

  if (bookingsQuery.isLoading) return <Spinner />;

  return (
    <main className="resource-page">
      <header className="resource-header">
        <p className="listings-page__eyebrow">Guest</p>
        <h1>My bookings</h1>
      </header>
      {bookingsQuery.isError && <p>{bookingsQuery.error.message}</p>}
      <section className="resource-grid">
        {(bookingsQuery.data ?? []).map((booking) => (
          <article className="resource-card" key={booking.id}>
            <img src={booking.listingImg} alt={booking.listingTitle} />
            <h2>{booking.listingTitle}</h2>
            <p>
              {booking.checkIn} to {booking.checkOut} · {booking.guests} guests
            </p>
            <p>{booking.status}</p>
            <strong>{numeral(booking.totalPrice).format('$0,0')}</strong>
            <button type="button" onClick={() => cancelBooking.mutate(booking.id)}>
              Cancel Booking
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}
