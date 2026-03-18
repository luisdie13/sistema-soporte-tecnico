import pool from '../config/db.js';

class TicketRepository {
  /**
   * Repository method: findAll
   * Retrieves all tickets with related product and customer data
   * Optionally filters by support level (1 or 2)
   * @param {number|null} level - Optional support level filter (1 or 2)
   * @returns {Array} - Array of ticket objects with related data
   */
  async findAll(level = null) {
    // Base query joins tickets with products, customers, and assigned users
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

    // Filter by level if provided (used for L2 agents to see only escalated tickets)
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

  /**
   * Repository method: findById
   * Retrieves a single ticket with all related product and customer data
   * @param {string} ticketId - Ticket ID (UUID)
   * @returns {Object|null} - Ticket object with relationships or null if not found
   */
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

  /**
   * Repository method: create
   * Creates a new ticket with initial status of OPEN and level 1
   * @param {Object} data - Ticket data including productId, subject, description, type, impact, and optional assignedUserId
   * @returns {Object} - Created ticket object
   */
  async create({ productId, assignedUserId, subject, description, type, impact }) {
    const { rows } = await pool.query(
      `INSERT INTO tickets (product_id, assigned_user_id, subject, description, type, impact)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [productId, assignedUserId || null, subject, description, type, impact]
    );
    return rows[0];
  }

  /**
   * Repository method: updateStatus
   * Updates the status of a ticket
   * @param {string} ticketId - Ticket ID (UUID)
   * @param {string} status - New status (OPEN, IN_PROGRESS, ESCALATED, CLOSED)
   * @returns {Object|null} - Updated ticket object or null if not found
   */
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

  /**
   * Repository method: escalate
   * Escalates a ticket to level 2 and sets status to ESCALATED
   * @param {string} ticketId - Ticket ID (UUID)
   * @returns {Object|null} - Updated ticket object or null if not found
   */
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

  /**
   * Repository method: assignUser
   * Assigns a ticket to a support agent
   * @param {string} ticketId - Ticket ID (UUID)
   * @param {string} userId - User ID (UUID) of the agent to assign
   * @returns {Object|null} - Updated ticket object or null if not found
   */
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

  /**
   * Repository method: softDelete
   * Soft-deletes a ticket by setting deleted_at timestamp (does not remove from database)
   * @param {string} ticketId - Ticket ID (UUID)
   */
  async softDelete(ticketId) {
    await pool.query(
      'UPDATE tickets SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE ticket_id = $1',
      [ticketId]
    );
  }
}

export default new TicketRepository();
