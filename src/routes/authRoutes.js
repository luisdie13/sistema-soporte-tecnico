import { Router } from 'express';
import { login, register } from '../controllers/authController.js';

const router = Router();

/**
 * POST /api/auth/login
 * Authenticates a user with email and password
 * Returns user data and JWT token on success
 */
router.post('/login', login);

/**
 * POST /api/auth/register
 * Registers a new support agent (L1 or L2)
 * Creates a new user account with hashed password
 */
router.post('/register', register);

export default router;
