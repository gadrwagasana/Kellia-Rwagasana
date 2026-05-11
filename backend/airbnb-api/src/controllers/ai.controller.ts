import { ListingType, Prisma } from '@prisma/client';
import type { Request, Response } from 'express';
import { model, extractionModel } from '../config/ai.js';
import { getCache, setCache } from '../config/cache.js';
import { prisma } from '../config/prisma.js';
import { AppError, asyncHandler } from '../middlewares/errorHandler.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { listingQuerySchema } from '../validators/listings.validator.js';
import { aiChatSchema, aiSearchSchema, aiToneSchema } from '../validators/profile.validator.js';

type SearchFilters = {
  location: string | null;
  type: ListingType | null;
  maxPrice: number | null;
  guests: number | null;
};

type RecommendationPayload = {
  preferences: string;
  searchFilters: SearchFilters;
  reason: string;
};

type ReviewSummary = {
  summary: string;
  positives: string[];
  negatives: string[];
  averageRating: number;
  totalReviews: number;
};

const chatSessions = new Map<string, { role: 'user' | 'assistant'; content: string }[]>();

function contentToString(content: unknown) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map((item) => JSON.stringify(item)).join('\n');
  return String(content);
}

function parseJson<T>(text: string, fallback: T): T {
  try {
    const match = text.match(/\{[\s\S]*\}/);
    return JSON.parse(match ? match[0] : text) as T;
  } catch {
    return fallback;
  }
}

function handleAiError(error: unknown): never {
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes('429')) throw new AppError(429, 'AI service is busy, please try again in a moment');
  if (message.includes('401')) throw new AppError(500, 'AI service configuration error');
  throw new AppError(500, 'AI request failed');
}

function filtersToWhere(filters: SearchFilters): Prisma.ListingWhereInput {
  return {
    ...(filters.location ? { location: { contains: filters.location, mode: 'insensitive' } } : {}),
    ...(filters.type ? { type: filters.type } : {}),
    ...(filters.maxPrice ? { pricePerNight: { lte: filters.maxPrice } } : {}),
    ...(filters.guests ? { guests: { gte: filters.guests } } : {})
  };
}

export const smartSearch = asyncHandler(async (req: Request, res: Response) => {
  const body = aiSearchSchema.safeParse(req.body);
  if (!body.success) throw body.error;
  const query = listingQuerySchema.parse(req.query);

  try {
    const aiResult = await extractionModel.invoke(
      `Extract Airbnb search filters from this query and return only JSON with keys location,type,maxPrice,guests. Valid type values: APARTMENT,HOUSE,VILLA,CABIN. Use null when unknown. Query: ${body.data.query}`
    );
    const filters = parseJson<SearchFilters>(contentToString(aiResult.content), {
      location: null,
      type: null,
      maxPrice: null,
      guests: null
    });

    if (!filters.location && !filters.type && !filters.maxPrice && !filters.guests) {
      throw new AppError(400, 'Could not extract any filters from your query, please be more specific');
    }

    const where = filtersToWhere(filters);
    const skip = (query.page - 1) * query.limit;
    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        skip,
        take: query.limit,
        include: { user: { select: { name: true, email: true } } }
      }),
      prisma.listing.count({ where })
    ]);

    res.json({ filters, data: listings, meta: { total, page: query.page, limit: query.limit, totalPages: Math.ceil(total / query.limit) } });
  } catch (error) {
    if (error instanceof AppError) throw error;
    handleAiError(error);
  }
});

export const generateListingDescription = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  const body = aiToneSchema.safeParse(req.body);
  if (!body.success) throw body.error;

  const listing = await prisma.listing.findUnique({ where: { id: req.params.id } });
  if (!listing) throw new AppError(404, 'Listing not found');
  if (listing.userId !== authReq.userId) throw new AppError(403, 'You can only update your own listings');

  const toneInstruction = {
    professional: 'formal, clear, and business-like',
    casual: 'friendly, relaxed, and conversational',
    luxury: 'elegant, premium, and aspirational'
  }[body.data.tone];

  try {
    const aiResult = await model.invoke(
      `Write a polished ${toneInstruction} Airbnb listing description for: ${listing.title}, ${listing.location}, ${listing.type}, ${listing.guests} guests, amenities ${listing.amenities.join(', ')}.`
    );
    const description = contentToString(aiResult.content).trim();
    const updated = await prisma.listing.update({ where: { id: listing.id }, data: { description } });
    res.json({ description, listing: updated });
  } catch (error) {
    handleAiError(error);
  }
});

export const supportChat = asyncHandler(async (req: Request, res: Response) => {
  const body = aiChatSchema.safeParse(req.body);
  if (!body.success) throw body.error;

  const listing = body.data.listingId ? await prisma.listing.findUnique({ where: { id: body.data.listingId } }) : null;
  if (body.data.listingId && !listing) throw new AppError(404, 'Listing not found');

  const history = chatSessions.get(body.data.sessionId) ?? [];
  history.push({ role: 'user', content: body.data.message });
  const trimmed = history.slice(-20);

  const systemPrompt = listing
    ? `You are helping with this listing. Title: ${listing.title}. Location: ${listing.location}. Price per night: $${listing.pricePerNight}. Max guests: ${listing.guests}. Type: ${listing.type}. Amenities: ${listing.amenities.join(', ')}. Description: ${listing.description}. If asked something not covered, say you do not have that information.`
    : 'You are a helpful guest support assistant for an Airbnb-like platform.';

  try {
    const aiResult = await model.invoke(`${systemPrompt}\n\nConversation:\n${trimmed.map((message) => `${message.role}: ${message.content}`).join('\n')}`);
    const response = contentToString(aiResult.content);
    trimmed.push({ role: 'assistant', content: response });
    chatSessions.set(body.data.sessionId, trimmed.slice(-20));
    res.json({ response, sessionId: body.data.sessionId, messageCount: chatSessions.get(body.data.sessionId)?.length ?? 0 });
  } catch (error) {
    handleAiError(error);
  }
});

export const recommendListings = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  if (!authReq.userId) throw new AppError(401, 'Authentication required');

  const bookings = await prisma.booking.findMany({
    where: { userId: authReq.userId },
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { listing: true }
  });

  if (!bookings.length) throw new AppError(400, 'No booking history found. Make some bookings first to get recommendations.');

  try {
    const aiResult = await extractionModel.invoke(
      `Analyze this booking history and return only JSON: {"preferences":"string","searchFilters":{"location":"string or null","type":"APARTMENT|HOUSE|VILLA|CABIN or null","maxPrice":number or null,"guests":number or null},"reason":"string"}. History: ${bookings.map((booking) => `${booking.listing.location}, ${booking.listing.type}, $${booking.listing.pricePerNight}, ${booking.guests} guests`).join('; ')}`
    );
    const payload = parseJson<RecommendationPayload>(contentToString(aiResult.content), {
      preferences: 'Could not infer preferences reliably',
      searchFilters: { location: null, type: null, maxPrice: null, guests: null },
      reason: 'AI returned an incomplete response'
    });
    const bookedIds = bookings.map((booking) => booking.listingId);
    const recommendations = await prisma.listing.findMany({
      where: { ...filtersToWhere(payload.searchFilters), id: { notIn: bookedIds } },
      include: { user: { select: { name: true, email: true } } },
      take: 10
    });
    res.json({ ...payload, recommendations });
  } catch (error) {
    handleAiError(error);
  }
});

export const reviewSummary = asyncHandler(async (req: Request, res: Response) => {
  const cacheKey = `ai:review-summary:${req.params.id}`;
  const cached = getCache<ReviewSummary>(cacheKey);
  if (cached) {
    res.json(cached);
    return;
  }

  const listing = await prisma.listing.findUnique({
    where: { id: req.params.id },
    include: { reviews: { include: { user: { select: { name: true } } } } }
  });
  if (!listing) throw new AppError(404, 'Listing not found');
  if (listing.reviews.length < 3) throw new AppError(400, 'Not enough reviews to generate a summary (minimum 3 required)');

  const averageRating = listing.reviews.reduce((sum, review) => sum + review.rating, 0) / listing.reviews.length;

  try {
    const aiResult = await model.invoke(
      `Summarize these reviews as JSON with keys summary, positives array, negatives array. Reviews: ${listing.reviews.map((review) => `${review.user.name}: ${review.rating}/5 ${review.comment}`).join('\n')}`
    );
    const aiSummary = parseJson<Omit<ReviewSummary, 'averageRating' | 'totalReviews'>>(contentToString(aiResult.content), {
      summary: 'Guests shared mixed but generally useful feedback about this listing.',
      positives: [],
      negatives: []
    });
    const payload = { ...aiSummary, averageRating, totalReviews: listing.reviews.length };
    setCache(cacheKey, payload, 600);
    res.json(payload);
  } catch (error) {
    handleAiError(error);
  }
});
