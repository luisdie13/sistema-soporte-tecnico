import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import userRepository from '../repositories/userRepository.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: resolve(__dirname, '../../.env') });

class AuthService {
  async register(fullName, email, password, role) {
    const existing = await userRepository.findByEmail(email);
    if (existing) throw new Error('Email already registered');

    const salt = await bcrypt.genSalt(parseInt(process.env.SALT_ROUNDS));
    const hash = await bcrypt.hash(password, salt);

    const newUser = await userRepository.createUser({
      fullName,
      email,
      passwordHash: hash,
      passwordSalt: salt,
      role,
    });

    return newUser;
  }

  async login(email, password) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new Error('Invalid credentials');

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) throw new Error('Invalid credentials');

    const token = jwt.sign(
      { userId: user.user_id, role: user.role, fullName: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return {
      user: { id: user.user_id, fullName: user.full_name, email: user.email, role: user.role },
      token,
    };
  }
}

export default new AuthService();
