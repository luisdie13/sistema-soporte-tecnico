import pool from '../config/db.js';

class UserRepository {
  async findByEmail(email) {
    const { rows } = await pool.query(
      'SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL',
      [email]
    );
    return rows[0] || null;
  }

  async findById(userId) {
    const { rows } = await pool.query(
      'SELECT user_id, full_name, email, role, created_at FROM users WHERE user_id = $1 AND deleted_at IS NULL',
      [userId]
    );
    return rows[0] || null;
  }

  async createUser({ fullName, email, passwordHash, passwordSalt, role }) {
    const { rows } = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, password_salt, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING user_id, full_name, email, role, created_at`,
      [fullName, email, passwordHash, passwordSalt, role]
    );
    return rows[0];
  }

  async softDelete(userId) {
    await pool.query(
      'UPDATE users SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE user_id = $1',
      [userId]
    );
  }

  async findAll() {
    const { rows } = await pool.query(
      'SELECT user_id, full_name, email, role, created_at FROM users WHERE deleted_at IS NULL ORDER BY full_name'
    );
    return rows;
  }
}

export default new UserRepository();
