import pool from '../config/db.js';

class TicketRepository {
  async findAll(level = null) {
    const baseQuery = `
      SELECT
        t.ticket_id,
        t.subject,
        t.description,
        t.type,
        t.impact,
        t.status,
        t.current_level,
        t.created_at,
        t.updated_at,
        p.product_name,
        c.nit AS customer_nit,
        c.company_name,
        u.full_name AS assigned_to
      FROM tickets t
      JOIN products p ON p.product_id = t.product_id
      JOIN customers c ON c.nit = p.nit_customer
      LEFT JOIN users u ON u.user_id = t.assigned_user_id
      WHERE t.deleted_at IS NULL
    `;

    if (level) {
      const { rows } = await pool.query(
        baseQuery + ' AND t.current_level = $1 ORDER BY t.created_at DESC',
        [level]
      );
      return rows;
    }

    const { rows } = await pool.query(baseQuery + ' ORDER BY t.created_at DESC');
    return rows;
  }

  async findById(ticketId) {
    const { rows } = await pool.query(
      `SELECT
        t.*,
        p.product_name,
        c.nit AS customer_nit,
        c.company_name,
        u.full_name AS assigned_to,
        u.user_id AS assigned_user_id
       FROM tickets t
       JOIN products p ON p.product_id = t.product_id
       JOIN customers c ON c.nit = p.nit_customer
       LEFT JOIN users u ON u.user_id = t.assigned_user_id
       WHERE t.ticket_id = $1 AND t.deleted_at IS NULL`,
      [ticketId]
    );
    return rows[0] || null;
  }

  async create({ productId, assignedUserId, subject, description, type, impact }) {
    const { rows } = await pool.query(
      `INSERT INTO tickets (product_id, assigned_user_id, subject, description, type, impact)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [productId, assignedUserId || null, subject, description, type, impact]
    );
    return rows[0];
  }

  async updateStatus(ticketId, status) {
    const { rows } = await pool.query(
      `UPDATE tickets
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE ticket_id = $2 AND deleted_at IS NULL
       RETURNING *`,
      [status, ticketId]
    );
    return rows[0] || null;
  }

  async escalate(ticketId) {
    const { rows } = await pool.query(
      `UPDATE tickets
       SET current_level = 2, status = 'ESCALATED', updated_at = CURRENT_TIMESTAMP
       WHERE ticket_id = $1 AND deleted_at IS NULL
       RETURNING *`,
      [ticketId]
    );
    return rows[0] || null;
  }

  async assignUser(ticketId, userId) {
    const { rows } = await pool.query(
      `UPDATE tickets
       SET assigned_user_id = $1, updated_at = CURRENT_TIMESTAMP
       WHERE ticket_id = $2 AND deleted_at IS NULL
       RETURNING *`,
      [userId, ticketId]
    );
    return rows[0] || null;
  }

  async softDelete(ticketId) {
    await pool.query(
      'UPDATE tickets SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE ticket_id = $1',
      [ticketId]
    );
  }
}

export default new TicketRepository();
