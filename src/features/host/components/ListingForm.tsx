import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { Listing } from '../../listings';
import { listingSchema, type ListingFormValues } from '../schemas/listing';

interface ListingFormProps {
  listing?: Listing;
  onSubmit: (values: ListingFormValues) => void;
  submitting: boolean;
}

export function ListingForm({ listing, onSubmit, submitting }: ListingFormProps) {
  const [preview, setPreview] = useState(listing?.img ?? '');
  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: listing?.title ?? '',
      description: listing?.description ?? '',
      location: listing?.location ?? '',
      price: listing?.price ?? 100,
      category: listing?.category ?? 'city',
      superhost: listing?.superhost ?? false,
      available: listing?.available ?? true,
      availableFrom: listing?.availableFrom ?? '',
      img: listing?.img ?? '',
    },
  });

  return (
    <form className="resource-form" onSubmit={form.handleSubmit(onSubmit)}>
      <label>
        Title
        <input {...form.register('title')} />
        <span>{form.formState.errors.title?.message}</span>
      </label>
      <label>
        Description
        <textarea {...form.register('description')} />
        <span>{form.formState.errors.description?.message}</span>
      </label>
      <label>
        Location
        <input {...form.register('location')} />
        <span>{form.formState.errors.location?.message}</span>
      </label>
      <label>
        Price
        <input type="number" {...form.register('price', { valueAsNumber: true })} />
        <span>{form.formState.errors.price?.message}</span>
      </label>
      <label>
        Category
        <select {...form.register('category')}>
          <option value="beach">Beach</option>
          <option value="mountain">Mountain</option>
          <option value="city">City</option>
          <option value="countryside">Countryside</option>
        </select>
      </label>
      <label>
        Available from
        <input type="date" {...form.register('availableFrom')} />
        <span>{form.formState.errors.availableFrom?.message}</span>
      </label>
      <label>
        Image
        <input
          type="file"
          accept="image/*"
          {...form.register('imageFile', {
            onChange: (event) => {
              const file = (event.target as HTMLInputElement).files?.[0];
              if (!file) return;
              const url = URL.createObjectURL(file);
              setPreview(url);
              form.setValue('img', url, { shouldValidate: true });
            },
          })}
        />
        <span>{form.formState.errors.imageFile?.message ?? form.formState.errors.img?.message}</span>
      </label>
      {preview && <img className="photo-preview" src={preview} alt="Listing preview" />}
      <label className="checkbox-label">
        <input type="checkbox" {...form.register('superhost')} />
        Superhost
      </label>
      <label className="checkbox-label">
        <input type="checkbox" {...form.register('available')} />
        Available
      </label>
      <button type="submit" disabled={submitting}>
        Save listing
      </button>
    </form>
  );
}
