import 'dotenv/config';
import bcrypt from 'bcrypt';
import { ListingType, PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@airbnb.test' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@airbnb.test',
      username: 'admin',
      phone: '1000000000',
      password,
      role: Role.ADMIN
    }
  });

  const host = await prisma.user.upsert({
    where: { email: 'host@airbnb.test' },
    update: {},
    create: {
      name: 'Host User',
      email: 'host@airbnb.test',
      username: 'host',
      phone: '2000000000',
      password,
      role: Role.HOST
    }
  });

  const guest = await prisma.user.upsert({
    where: { email: 'guest@airbnb.test' },
    update: {},
    create: {
      name: 'Guest User',
      email: 'guest@airbnb.test',
      username: 'guest',
      phone: '3000000000',
      password,
      role: Role.GUEST
    }
  });

  const listing = await prisma.listing.upsert({
    where: { id: '11111111-1111-4111-8111-111111111111' },
    update: {},
    create: {
      id: '11111111-1111-4111-8111-111111111111',
      title: 'Cozy Apartment in Kigali',
      description: 'A bright apartment with fast Wi-Fi, a kitchen, and easy access to downtown Kigali.',
      location: 'Kigali',
      pricePerNight: 90,
      guests: 2,
      type: ListingType.APARTMENT,
      amenities: ['wifi', 'kitchen', 'parking'],
      userId: host.id
    }
  });

  await prisma.booking.createMany({
    data: [
      {
        userId: guest.id,
        listingId: listing.id,
        checkIn: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
        checkOut: new Date(Date.now() + 1000 * 60 * 60 * 24 * 34),
        guests: 2,
        total: 360
      }
    ],
    skipDuplicates: true
  });

  await prisma.review.createMany({
    data: [
      { userId: guest.id, listingId: listing.id, rating: 5, comment: 'Clean, central, and very comfortable.' },
      { userId: guest.id, listingId: listing.id, rating: 4, comment: 'Great Wi-Fi and responsive host.' },
      { userId: guest.id, listingId: listing.id, rating: 5, comment: 'Excellent location and smooth check-in.' }
    ],
    skipDuplicates: true
  });

  console.log(`Seed complete: ${admin.email}, ${host.email}, ${guest.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
