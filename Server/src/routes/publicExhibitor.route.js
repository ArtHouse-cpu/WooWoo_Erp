import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  completeExhibitorApplication,
  createExhibitorOrder,
  createPublicExhibitor,
  verifyExhibitorPayment,
} from '../controllers/exhibitor.controller.js';

const applyLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {success: false, message: 'Too many applications. Please try again in a few minutes.'},
});

const router = express.Router();

router.post('/order', applyLimiter, createExhibitorOrder);
router.post('/verify', applyLimiter, verifyExhibitorPayment);
router.post('/complete', applyLimiter, completeExhibitorApplication);
router.post('/', applyLimiter, createPublicExhibitor);

export default router;
