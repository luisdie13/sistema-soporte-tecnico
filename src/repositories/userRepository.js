import pool from '../config/db.js';

class UserRepository {
  /**
   * Repository method: findByEmail
   * Retrieves a user by email address (excludes soft-deleted users)
   * @param {string} email - User email
   * @returns {Object|null} - User object or null if not found
   */
  async findByEmail(email) {
    const { rows } = await pool.query(
      'SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL',
      [email]
    );
    return rows[0] || null;
  }

  /**
   * Repository method: findById
   * Retrieves a user by ID with essential fields (excludes soft-deleted users)
   * @param {string} userId - User ID (UUID)
   * @returns {Object|null} - User object or null if not found
   */
  async findById(userId) {
    const { rows } = await pool.query(
      'SELECT user_id, full_name, email, role, created_at FROM users WHERE user_id = $1 AND deleted_at IS NULL',
      [userId]
    );
    return rows[0] || null;
  }

  /**
   * Repository method: createUser
   * Creates a new user with hashed password
   * @param {Object} data - User data including fullName, email, passwordHash, passwordSalt, role
   * @returns {Object} - Created user object
   */
  async createUser({ fullName, email, passwordHash, role }) {
    const { rows } = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, full_name, email, role, created_at`,
      [fullName, email, passwordHash, role]
    );
    return rows[0];
  }
}

export default new UserRepository();
