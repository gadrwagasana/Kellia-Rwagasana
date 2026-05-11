import { Router } from 'express';
import {
  generateListingDescription,
  recommendListings,
  reviewSummary,
  smartSearch,
  supportChat
} from '../../controllers/ai.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const aiRouter = Router();

aiRouter.post('/search', smartSearch);
aiRouter.post('/listings/:id/generate-description', authenticate, generateListingDescription);
aiRouter.post('/chat', supportChat);
aiRouter.post('/recommend', authenticate, recommendListings);
aiRouter.get('/listings/:id/review-summary', reviewSummary);

export default aiRouter;
