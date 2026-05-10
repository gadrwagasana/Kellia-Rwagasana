export interface Listing {
  id: number;
  title: string;
  description?: string;
  location: string;
  price: number;
  rating: number;
  superhost: boolean;
  available: boolean;
  availableFrom: string;
  img: string;
  category: 'beach' | 'mountain' | 'city' | 'countryside';
  status?: 'draft' | 'pending' | 'published' | 'rejected';
  hostId?: number;
  hostName?: string;
  earnings?: number;
  bookings?: number;
}
