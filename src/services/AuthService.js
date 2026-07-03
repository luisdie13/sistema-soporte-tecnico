import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userRepository from '../repositories/userRepository.js';

class AuthService {
  async register(fullName, email, password, role) {
    const existing = await userRepository.findByEmail(email);
    if (existing) throw new Error('Email already registered');

    const saltRounds = parseInt(process.env.SALT_ROUNDS) || 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    return userRepository.createUser({ fullName, email, passwordHash, role });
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
