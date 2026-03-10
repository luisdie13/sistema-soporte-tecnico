import commentRepository from '../repositories/commentRepository.js';
import ticketRepository from '../repositories/ticketRepository.js';

class CommentService {
  async getByTicket(ticketId) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    return commentRepository.findByTicket(ticketId);
  }

  async create(ticketId, userId, content, userRole) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');

    // L2 agents can only comment on escalated tickets
    if (userRole === 'L2' && ticket.current_level !== 2) {
      throw new Error('L2 agents can only comment on escalated tickets');
    }

    return commentRepository.create({ ticketId, userId, content });
  }
}

export default new CommentService();
