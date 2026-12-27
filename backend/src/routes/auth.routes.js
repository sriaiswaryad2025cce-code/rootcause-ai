import { Router } from 'express';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import {
  register,
  login,
  me,
  updateProfile,
  registerSchema,
  loginSchema,
  profileSchema,
} from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', authLimiter, validateBody(registerSchema), register);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.get('/me', protect, me);
router.patch('/me', protect, validateBody(profileSchema), updateProfile);

// JWTs are stateless; logout is handled client-side by discarding the token.

export default router;
