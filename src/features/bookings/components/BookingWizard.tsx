import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import numeral from 'numeral';
import type { Listing } from '../../listings';
import { useCreateBooking } from '../hooks/useCreateBooking';
import {
  bookingDatesSchema,
  guestInfoSchema,
  paymentSchema,
  type BookingDates,
  type BookingDraft,
  type GuestInfo,
  type PaymentInfo,
} from '../schemas/booking';

interface BookingWizardProps {
  listing: Listing;
}

export function BookingWizard({ listing }: BookingWizardProps) {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Partial<BookingDraft>>({});
  const [photoPreview, setPhotoPreview] = useState<string>();
  const createBooking = useCreateBooking(listing.id);
  const datesForm = useForm<BookingDates>({ resolver: zodResolver(bookingDatesSchema), defaultValues: { guests: 1 } });
  const guestForm = useForm<GuestInfo>({ resolver: zodResolver(guestInfoSchema) });
  const paymentForm = useForm<PaymentInfo>({ resolver: zodResolver(paymentSchema) });
  const nights =
    draft.checkIn && draft.checkOut
      ? Math.max(1, Math.ceil((new Date(draft.checkOut).getTime() - new Date(draft.checkIn).getTime()) / 86400000))
      : 1;
  const totalPrice = nights * listing.price;

  return (
    <section className="booking-wizard">
      <h2>Book this stay</h2>
      <p>Step {step} of 4</p>

      {step === 1 && (
        <form
          onSubmit={datesForm.handleSubmit((values) => {
            setDraft((current) => ({ ...current, ...values }));
            setStep(2);
          })}
        >
          <label>
            Check in
            <input type="date" {...datesForm.register('checkIn')} />
            <span>{datesForm.formState.errors.checkIn?.message}</span>
          </label>
          <label>
            Check out
            <input type="date" {...datesForm.register('checkOut')} />
            <span>{datesForm.formState.errors.checkOut?.message}</span>
          </label>
          <label>
            Guests
            <input type="number" {...datesForm.register('guests', { valueAsNumber: true })} />
            <span>{datesForm.formState.errors.guests?.message}</span>
          </label>
          <button type="submit">Next</button>
        </form>
      )}

      {step === 2 && (
        <form
          onSubmit={guestForm.handleSubmit((values) => {
            setDraft((current) => ({ ...current, name: values.name, email: values.email, phone: values.phone, photoPreview }));
            setStep(3);
          })}
        >
          <label>
            Name
            <input {...guestForm.register('name')} />
            <span>{guestForm.formState.errors.name?.message}</span>
          </label>
          <label>
            Email
            <input type="email" {...guestForm.register('email')} />
            <span>{guestForm.formState.errors.email?.message}</span>
          </label>
          <label>
            Phone
            <input {...guestForm.register('phone')} />
            <span>{guestForm.formState.errors.phone?.message}</span>
          </label>
          <label>
            Profile photo
            <input
              type="file"
              accept="image/*"
              {...guestForm.register('photo', {
                onChange: (event) => {
                  const file = (event.target as HTMLInputElement).files?.[0];
                  setPhotoPreview(file ? URL.createObjectURL(file) : undefined);
                },
              })}
            />
            <span>{guestForm.formState.errors.photo?.message}</span>
          </label>
          {photoPreview && <img className="photo-preview" src={photoPreview} alt="Profile preview" />}
          <button type="submit">Next</button>
        </form>
      )}

      {step === 3 && (
        <form
          onSubmit={paymentForm.handleSubmit((values) => {
            setDraft((current) => ({ ...current, ...values }));
            setStep(4);
          })}
        >
          <label>
            Card
            <input inputMode="numeric" {...paymentForm.register('card')} />
            <span>{paymentForm.formState.errors.card?.message}</span>
          </label>
          <label>
            Expiry
            <input placeholder="MM/YY" {...paymentForm.register('expiry')} />
            <span>{paymentForm.formState.errors.expiry?.message}</span>
          </label>
          <label>
            CVV
            <input inputMode="numeric" {...paymentForm.register('cvv')} />
            <span>{paymentForm.formState.errors.cvv?.message}</span>
          </label>
          <button type="submit">Review</button>
        </form>
      )}

      {step === 4 && (
        <div className="booking-summary">
          <h3>Confirm your booking</h3>
          <p>{listing.title}</p>
          <p>
            {draft.checkIn} to {draft.checkOut} for {draft.guests} guests
          </p>
          <p>
            {draft.name} · {draft.email}
          </p>
          <strong>{numeral(totalPrice).format('$0,0')}</strong>
          <button
            type="button"
            onClick={() => createBooking.mutate({ ...(draft as BookingDraft), totalPrice })}
            disabled={createBooking.isPending}
          >
            Confirm Booking
          </button>
        </div>
      )}
    </section>
  );
}
