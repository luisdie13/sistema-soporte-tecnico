import authService from '../services/AuthService.js';

/**
 * Controller: login
 * Handles user login requests by validating credentials and returning a JWT token
 * @param {Object} req - Express request object containing email and password in body
 * @param {Object} res - Express response object
 */
export async function login(req, res) {
  try {
    const { email, password } = req.body;
    // Validate that both email and password are provided
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    // Authenticate user and retrieve token
    const result = await authService.login(email, password);
    res.json(result);
  } catch (err) {
    // Return 401 if credentials are invalid
    res.status(401).json({ message: err.message });
  }
}

/**
 * Controller: register
 * Handles user registration requests to create new support agents (L1 or L2)
 * @param {Object} req - Express request object containing fullName, email, password, and role in body
 * @param {Object} res - Express response object
 */
export async function register(req, res) {
  try {
    const { fullName, email, password, role } = req.body;
    // Validate all required fields are provided
    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    // Validate that role is either L1 or L2
    if (!['L1', 'L2'].includes(role)) {
      return res.status(400).json({ message: 'Role must be L1 or L2' });
    }
    // Create new user account in the database
    const user = await authService.register(fullName, email, password, role);
    res.status(201).json(user);
  } catch (err) {
    // Return 400 if registration fails (e.g., email already exists)
    res.status(400).json({ message: err.message });
  }
}
