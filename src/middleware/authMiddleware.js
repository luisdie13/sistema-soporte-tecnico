import jwt from 'jsonwebtoken';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// Load environment variables containing JWT secret
config({ path: resolve(__dirname, '../../.env') });

/**
 * Middleware: authenticate
 * Verifies the JWT token from the Authorization header and attaches decoded user data to the request
 * Tokens must be in format: "Bearer <token>"
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // Return 401 if no token is provided
  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    // Verify and decode the JWT token using the secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    // Return 403 if token is invalid or expired
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

/**
 * Middleware factory: requireRole
 * Creates a middleware that checks if the authenticated user has one of the specified roles
 * Used to protect routes that require specific role-based access (e.g., L1 or L2 agents)
 * @param {...string} roles - One or more role strings to authorize (e.g., 'L1', 'L2')
 * @returns {Function} Middleware function that checks user role
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    // Check if user exists and has an authorized role
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    next();
  };
}
