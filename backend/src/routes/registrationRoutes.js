import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { registerForEvent } from '../controllers/registrationsController.js';

const router = express.Router();
router.post('/', authenticate, registerForEvent);
export default router;
