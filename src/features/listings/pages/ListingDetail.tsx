import dayjs from 'dayjs';
import numeral from 'numeral';
import { FaMapMarkerAlt, FaStar } from 'react-icons/fa';
import { useNavigate, useParams } from 'react-router-dom';
import { BookingWizard } from '../../bookings';
import { Spinner } from '../../../shared/components/Spinner';
import { useListing } from '../hooks/useListing';

export function ListingDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: listing, isLoading, isError, refetch } = useListing(id);

  if (isLoading) {
    return <Spinner />;
  }

  if (isError || !listing) {
    return (
      <main className="detail-page">
        <section className="detail-empty">
          <h1>Listing not found</h1>
          {isError && (
            <button type="button" onClick={() => void refetch()}>
              Try again
            </button>
          )}
          <button type="button" onClick={() => navigate(-1)}>
            Back
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="detail-page">
      <button className="back-button" type="button" onClick={() => navigate(-1)}>
        Back
      </button>
      <article className="detail-layout">
        <img src={listing.img} alt={listing.title} />
        <section>
          <p className="listings-page__eyebrow">{listing.category}</p>
          <h1>{listing.title}</h1>
          <p className="detail-location">
            <FaMapMarkerAlt aria-hidden="true" />
            {listing.location}
          </p>
          <p className="detail-rating">
            <FaStar aria-hidden="true" />
            {numeral(listing.rating).format('0.00')}
          </p>
          <div className="detail-tags">
            {listing.superhost && <span>Superhost</span>}
            <span>{listing.available ? 'Available' : 'Booked'}</span>
            {listing.status && <span>{listing.status}</span>}
          </div>
          <p className="detail-price">
            <strong>{numeral(listing.price).format('$0')}</strong> night
          </p>
          <p>Available from {dayjs(listing.availableFrom).format('MMM D, YYYY')}</p>
          <BookingWizard listing={listing} />
        </section>
      </article>
    </main>
  );
}
