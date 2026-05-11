import clsx from 'clsx';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import numeral from 'numeral';
import { memo } from 'react';
import { FaHeart, FaMapMarkerAlt, FaRegHeart, FaStar } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import type { Listing } from '../types';
import styles from './ListingCard.module.css';

interface ListingCardProps {
  listing: Listing;
  saved: boolean;
  onToggleSave: (id: number, title: string) => void;
}

function ListingCardComponent({ listing, saved, onToggleSave }: ListingCardProps) {
  const availableFrom = format(new Date(`${listing.availableFrom}T00:00:00`), 'MMM d, yyyy');

  return (
    <motion.article
      className={clsx(styles.card, {
        [styles.saved]: saved,
        [styles.superhostCard]: listing.superhost,
      })}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
    >
      <div className={styles.imageWrap}>
        <Link className={styles.imageLink} to={`/listings/${listing.id}`} aria-label={`View ${listing.title}`}>
          <img className={styles.image} src={listing.img} alt={listing.title} />
        </Link>
        <button
          className={clsx(styles.saveButton, { [styles.saveButtonActive]: saved })}
          type="button"
          aria-label={saved ? `Unsave ${listing.title}` : `Save ${listing.title}`}
          aria-pressed={saved}
          onClick={() => onToggleSave(listing.id, listing.title)}
        >
          {saved ? <FaHeart aria-hidden="true" /> : <FaRegHeart aria-hidden="true" />}
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.metaRow}>
          <span className={styles.category}>{listing.category}</span>
          <span className={styles.rating}>
            <FaStar aria-hidden="true" />
            {numeral(listing.rating).format('0.00')}
          </span>
        </div>

        <h2 className={styles.title}>
          <Link to={`/listings/${listing.id}`}>{listing.title}</Link>
        </h2>

        <p className={styles.location}>
          <FaMapMarkerAlt aria-hidden="true" />
          {listing.location}
        </p>

        <div className={styles.tags}>
          {listing.status && <span className={clsx(styles.tag, styles.statusTag)}>{listing.status}</span>}
          {listing.superhost && <span className={clsx(styles.tag, styles.superhostTag)}>Superhost</span>}
          {listing.price > 300 && <span className={clsx(styles.tag, styles.luxuryTag)}>Luxury</span>}
          <span
            className={clsx(styles.tag, {
              [styles.availableTag]: listing.available,
              [styles.bookedTag]: !listing.available,
            })}
          >
            {listing.available ? 'Available' : 'Booked'}
          </span>
        </div>

        <div className={styles.footer}>
          <span>
            <strong>{numeral(listing.price).format('$0')}</strong> night
          </span>
          <span>From {availableFrom}</span>
        </div>
      </div>
    </motion.article>
  );
}

export const ListingCard = memo(ListingCardComponent);
