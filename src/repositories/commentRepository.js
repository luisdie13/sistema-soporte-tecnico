import pool from '../config/db.js';

class CommentRepository {
  /**
   * Repository method: findByTicket
   * Retrieves all comments for a specific ticket with author information
   * Comments are ordered chronologically (oldest first)
   * @param {string} ticketId - Ticket ID (UUID)
   * @returns {Array} - Array of comment objects with author details
   */
  async findByTicket(ticketId) {
    const { rows } = await pool.query(
      `SELECT
        c.comment_id,
        c.content,
        c.created_at,
        u.full_name AS author_name,
        u.role AS author_role
       FROM comments c
       JOIN users u ON u.user_id = c.user_id
       WHERE c.ticket_id = $1 AND c.deleted_at IS NULL
       ORDER BY c.created_at ASC`,
      [ticketId]
    );
    return rows;
  }

  /**
   * Repository method: create
   * Creates a new comment on a ticket
   * @param {Object} data - Comment data including ticketId, userId, content
   * @returns {Object} - Created comment object
   */
  async create({ ticketId, userId, content }) {
    const { rows } = await pool.query(
      `INSERT INTO comments (ticket_id, user_id, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [ticketId, userId, content]
    );
    return rows[0];
  }
}

export default new CommentRepository();
