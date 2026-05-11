import type { Listing } from '../features/listings';

export interface Booking {
  id: number;
  listingId: number;
  listingTitle: string;
  listingImg: string;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface AdminStats {
  totalUsers: number;
  totalListings: number;
  totalBookings: number;
  totalRevenue: number;
}

export interface BookingFilters {
  status?: string;
  from?: string;
  to?: string;
  page?: number;
}

const API_URL = import.meta.env.VITE_API_URL ?? '';

const imageUrls = [
  'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1518732714860-b62714ce0c59?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1200&q=80',
];

const categories: Listing['category'][] = ['beach', 'mountain', 'city', 'countryside'];
const statuses: NonNullable<Listing['status']>[] = ['published', 'pending', 'published', 'rejected', 'draft'];

const mockListings: Listing[] = Array.from({ length: 50 }, (_, index) => {
  const id = index + 1;
  const category = categories[index % categories.length];
  const price = 140 + ((index * 37) % 360);

  return {
    id,
    title: `${category[0].toUpperCase()}${category.slice(1)} stay ${id}`,
    description:
      'A thoughtfully prepared stay with flexible spaces, strong natural light, fast Wi-Fi, local details, and everything guests need for a comfortable visit.',
    location: ['Malibu, California', 'Aspen, Colorado', 'Chicago, Illinois', 'Hudson Valley, New York'][index % 4],
    price,
    rating: 4.55 + ((index * 7) % 44) / 100,
    superhost: index % 3 === 0,
    available: index % 4 !== 1,
    availableFrom: `2025-${String((index % 12) + 1).padStart(2, '0')}-${String(((index * 3) % 27) + 1).padStart(2, '0')}`,
    img: imageUrls[index % imageUrls.length],
    category,
    status: statuses[index % statuses.length],
    hostId: index % 3 === 0 ? 2 : 1,
    hostName: index % 3 === 0 ? 'Avery Host' : 'Morgan Host',
    earnings: price * ((index % 6) + 1),
    bookings: (index % 6) + 1,
  };
});

let savedIds = new Set<number>([1, 5]);
let bookings: Booking[] = [
  {
    id: 1,
    listingId: 1,
    listingTitle: mockListings[0].title,
    listingImg: mockListings[0].img,
    guestName: 'Demo Guest',
    guestEmail: 'guest@example.com',
    checkIn: '2025-08-01',
    checkOut: '2025-08-05',
    guests: 2,
    totalPrice: mockListings[0].price * 4,
    status: 'confirmed',
  },
];

async function mockRequest<T>(path: string, method: string, body?: unknown): Promise<T> {
  await new Promise((resolve) => window.setTimeout(resolve, 250));
  const [rawPath, query = ''] = path.split('?');
  const parts = rawPath.split('/').filter(Boolean);

  if (rawPath === '/api/listings' && method === 'GET') return mockListings.filter((listing) => listing.status === 'published') as T;
  if (rawPath === '/api/listings/mine') return mockListings.filter((listing) => listing.hostId === 1) as T;
  if (rawPath === '/api/listings/pending') return mockListings.filter((listing) => listing.status === 'pending') as T;
  if (parts[0] === 'api' && parts[1] === 'listings' && parts[2] && method === 'GET') {
    const listing = mockListings.find((item) => item.id === Number(parts[2]));
    if (!listing) throw new Error('Listing not found');
    return listing as T;
  }
  if (rawPath === '/api/listings' && method === 'POST') {
    const nextListing: Listing = {
      ...(body as Listing),
      id: mockListings.length + 1,
      status: 'published',
      hostId: 1,
      hostName: 'Morgan Host',
    };
    mockListings.unshift(nextListing);
    return nextListing as T;
  }
  if (parts[0] === 'api' && parts[1] === 'listings' && parts[2] && method === 'PUT') {
    const index = mockListings.findIndex((item) => item.id === Number(parts[2]));
    mockListings[index] = { ...mockListings[index], ...(body as Partial<Listing>) };
    return mockListings[index] as T;
  }
  if (parts[0] === 'api' && parts[1] === 'listings' && parts[2] && method === 'DELETE') {
    const index = mockListings.findIndex((item) => item.id === Number(parts[2]));
    mockListings.splice(index, 1);
    return undefined as T;
  }
  if (parts[0] === 'api' && parts[1] === 'listings' && parts[3] === 'status') {
    const listing = mockListings.find((item) => item.id === Number(parts[2]));
    if (listing) listing.status = (body as { status: Listing['status'] }).status;
    return listing as T;
  }
  if (rawPath === '/api/saved') return Array.from(savedIds) as T;
  if (parts[0] === 'api' && parts[1] === 'saved') {
    const id = Number(parts[2]);
    savedIds = new Set(savedIds.has(id) ? Array.from(savedIds).filter((savedId) => savedId !== id) : [...savedIds, id]);
    return Array.from(savedIds) as T;
  }
  if (rawPath === '/api/bookings' && method === 'POST') {
    const payload = body as Partial<Booking> & { listingId: number };
    const listing = mockListings.find((item) => item.id === payload.listingId) ?? mockListings[0];
    const nextBooking: Booking = {
      id: bookings.length + 1,
      listingId: listing.id,
      listingTitle: listing.title,
      listingImg: listing.img,
      guestName: payload.guestName ?? 'Guest',
      guestEmail: payload.guestEmail ?? 'guest@example.com',
      checkIn: payload.checkIn ?? '',
      checkOut: payload.checkOut ?? '',
      guests: payload.guests ?? 1,
      totalPrice: payload.totalPrice ?? listing.price,
      status: 'pending',
    };
    bookings.unshift(nextBooking);
    return nextBooking as T;
  }
  if (rawPath === '/api/bookings/me') return bookings as T;
  if (rawPath === '/api/bookings/host') return bookings as T;
  if (rawPath === '/api/bookings/all') {
    const params = new URLSearchParams(query);
    const status = params.get('status');
    return bookings.filter((booking) => !status || status === 'all' || booking.status === status) as T;
  }
  if (parts[0] === 'api' && parts[1] === 'bookings' && parts[2] && method === 'DELETE') {
    bookings = bookings.filter((booking) => booking.id !== Number(parts[2]));
    return undefined as T;
  }
  if (parts[0] === 'api' && parts[1] === 'bookings' && parts[3] === 'status') {
    const booking = bookings.find((item) => item.id === Number(parts[2]));
    if (booking) booking.status = (body as { status: Booking['status'] }).status;
    return booking as T;
  }
  if (rawPath === '/api/admin/stats') {
    return {
      totalUsers: 128,
      totalListings: mockListings.length,
      totalBookings: bookings.length,
      totalRevenue: bookings.reduce((sum, booking) => sum + booking.totalPrice, 0),
    } as T;
  }
  if (parts[0] === 'api' && parts[1] === 'admin' && parts[2] === 'users') return undefined as T;

  throw new Error(`Unhandled API path: ${method} ${path}`);
}

async function request<T>(path: string, method: string, body?: unknown): Promise<T> {
  if (!API_URL) return mockRequest<T>(path, method, body);

  const token = localStorage.getItem('auth_token');
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) {
    localStorage.removeItem('auth_token');
    window.location.assign('/login');
    throw new Error('Unauthorized');
  }

  if (!response.ok) throw new Error(await response.text());
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string) => request<T>(path, 'GET'),
  post: <T>(path: string, body?: unknown) => request<T>(path, 'POST', body),
  put: <T>(path: string, body?: unknown) => request<T>(path, 'PUT', body),
  patch: <T>(path: string, body?: unknown) => request<T>(path, 'PATCH', body),
  delete: <T>(path: string) => request<T>(path, 'DELETE'),
};
