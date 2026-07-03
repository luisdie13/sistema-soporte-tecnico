import { Router } from 'express';
import { login, register } from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/login', login);

// Requires a valid JWT — only existing agents can create new accounts
router.post('/register', authenticate, register);

export default router;
