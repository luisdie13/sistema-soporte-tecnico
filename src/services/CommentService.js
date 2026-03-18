import commentRepository from '../repositories/commentRepository.js';
import ticketRepository from '../repositories/ticketRepository.js';

class CommentService {
  /**
   * Service method: getByTicket
   * Retrieves all comments for a specific ticket after validating ticket exists
   * @param {string} ticketId - Ticket ID
   * @returns {Array} - Array of comment objects
   */
  async getByTicket(ticketId) {
    // Verify ticket exists
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    return commentRepository.findByTicket(ticketId);
  }

  /**
   * Service method: create
   * Creates a new comment on a ticket with role-based permission checks
   * L2 agents can only comment on escalated tickets
   * @param {string} ticketId - Ticket ID
   * @param {string} userId - User ID creating the comment
   * @param {string} content - Comment content
   * @param {string} userRole - User role for permission checking
   * @returns {Object} - Created comment object
   */
  async create(ticketId, userId, content, userRole) {
    // Verify ticket exists
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');

    // L2 agents can only comment on escalated (level 2) tickets
    if (userRole === 'L2' && ticket.current_level !== 2) {
      throw new Error('L2 agents can only comment on escalated tickets');
    }

    return commentRepository.create({ ticketId, userId, content });
  }
}

export default new CommentService();
