import ticketRepository from '../repositories/ticketRepository.js';
import productRepository from '../repositories/productRepository.js';
import userRepository from '../repositories/userRepository.js';

class TicketService {
  /**
   * Service method: getAll
   * Retrieves tickets based on user role with role-based filtering
   * L1 sees all tickets, L2 only sees escalated (level 2) tickets
   * @param {string} userRole - User role ('L1' or 'L2')
   * @returns {Array} - Array of ticket objects
   */
  async getAll(userRole) {
    // L2 agents only see tickets that have been escalated to level 2
    const level = userRole === 'L2' ? 2 : null;
    return ticketRepository.findAll(level);
  }

  /**
   * Service method: getById
   * Retrieves a single ticket by ID
   * @param {string} ticketId - Ticket ID
   * @returns {Object} - Ticket object
   */
  async getById(ticketId) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    return ticket;
  }

  /**
   * Service method: create
   * Creates a new ticket after validating the product exists
   * @param {Object} data - Ticket data including productId, subject, description, type, impact
   * @returns {Object} - Created ticket object
   */
  async create({ productId, assignedUserId, subject, description, type, impact }) {
    // Verify product exists before creating ticket
    const product = await productRepository.findById(productId);
    if (!product) throw new Error('Product not found');

    return ticketRepository.create({ productId, assignedUserId, subject, description, type, impact });
  }

  /**
   * Service method: updateStatus
   * Updates ticket status with role-based permission checks
   * L2 can only update escalated tickets
   * @param {string} ticketId - Ticket ID
   * @param {string} status - New status (OPEN, IN_PROGRESS, ESCALATED, CLOSED)
   * @param {string} userRole - User role for permission checking
   * @returns {Object} - Updated ticket object
   */
  async updateStatus(ticketId, status, userRole) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');

    // L2 can only update tickets at level 2 (escalated tickets)
    if (userRole === 'L2' && ticket.current_level !== 2) {
      throw new Error('L2 agents can only modify escalated tickets');
    }

    // ESCALATED is set only by the dedicated /escalate endpoint
    const validStatuses = ['OPEN', 'IN_PROGRESS', 'CLOSED'];
    if (!validStatuses.includes(status)) throw new Error('Invalid status');

    return ticketRepository.updateStatus(ticketId, status);
  }

  /**
   * Service method: escalate
   * Escalates a ticket from L1 to L2 support level
   * Only L1 agents can escalate, and ticket must not already be at L2
   * @param {string} ticketId - Ticket ID
   * @param {string} userRole - User role for permission checking
   * @returns {Object} - Updated ticket object at level 2
   */
  async escalate(ticketId, userRole) {
    if (userRole !== 'L1') throw new Error('Only L1 agents can escalate tickets');

    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    if (ticket.current_level === 2) throw new Error('Ticket is already at L2');

    return ticketRepository.escalate(ticketId);
  }

  /**
   * Service method: assignUser
   * Assigns a ticket to a specific support agent
   * @param {string} ticketId - Ticket ID
   * @param {string} userId - User ID to assign ticket to
   * @returns {Object} - Updated ticket object
   */
  async assignUser(ticketId, userId) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');

    const user = await userRepository.findById(userId);
    if (!user) throw new Error('User not found');

    return ticketRepository.assignUser(ticketId, userId);
  }

  /**
   * Service method: softDelete
   * Soft-deletes a ticket (marks as deleted without removing from database)
   * @param {string} ticketId - Ticket ID
   */
  async softDelete(ticketId) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    await ticketRepository.softDelete(ticketId);
  }
}

export default new TicketService();
