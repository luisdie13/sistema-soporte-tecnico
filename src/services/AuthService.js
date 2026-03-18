import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import userRepository from '../repositories/userRepository.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// Load environment variables containing JWT secret and salt rounds
config({ path: resolve(__dirname, '../../.env') });

class AuthService {
  /**
   * Service method: register
   * Creates a new user account with bcrypt hashed password
   * @param {string} fullName - User's full name
   * @param {string} email - User's email (must be unique)
   * @param {string} password - User's plain text password
   * @param {string} role - User role ('L1' or 'L2')
   * @returns {Object} - Created user object
   */
  async register(fullName, email, password, role) {
    // Check if email already exists
    const existing = await userRepository.findByEmail(email);
    if (existing) throw new Error('Email already registered');

    // Generate salt and hash the password
    const salt = await bcrypt.genSalt(parseInt(process.env.SALT_ROUNDS));
    const hash = await bcrypt.hash(password, salt);

    // Create user in database with hashed password
    const newUser = await userRepository.createUser({
      fullName,
      email,
      passwordHash: hash,
      passwordSalt: salt,
      role,
    });

    return newUser;
  }

  /**
   * Service method: login
   * Authenticates user credentials and returns JWT token
   * @param {string} email - User's email
   * @param {string} password - User's plain text password
   * @returns {Object} - Object containing user data and JWT token
   */
  async login(email, password) {
    // Retrieve user from database by email
    const user = await userRepository.findByEmail(email);
    if (!user) throw new Error('Invalid credentials');

    // Compare provided password with stored hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) throw new Error('Invalid credentials');

    // Generate JWT token with 8-hour expiration
    const token = jwt.sign(
      { userId: user.user_id, role: user.role, fullName: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Return user data and token
    return {
      user: { id: user.user_id, fullName: user.full_name, email: user.email, role: user.role },
      token,
    };
  }
}

export default new AuthService();
