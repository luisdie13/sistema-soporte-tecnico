import ticketRepository from '../repositories/ticketRepository.js';
import productRepository from '../repositories/productRepository.js';

class TicketService {
  async getAll(userRole) {
    // L2 agents only see tickets that have been escalated to level 2
    const level = userRole === 'L2' ? 2 : null;
    return ticketRepository.findAll(level);
  }

  async getById(ticketId) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    return ticket;
  }

  async create({ productId, assignedUserId, subject, description, type, impact }) {
    const product = await productRepository.findById(productId);
    if (!product) throw new Error('Product not found');

    return ticketRepository.create({ productId, assignedUserId, subject, description, type, impact });
  }

  async updateStatus(ticketId, status, userRole) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');

    // L2 can only update tickets at level 2
    if (userRole === 'L2' && ticket.current_level !== 2) {
      throw new Error('L2 agents can only modify escalated tickets');
    }

    const validStatuses = ['OPEN', 'IN_PROGRESS', 'ESCALATED', 'CLOSED'];
    if (!validStatuses.includes(status)) throw new Error('Invalid status');

    return ticketRepository.updateStatus(ticketId, status);
  }

  async escalate(ticketId, userRole) {
    if (userRole !== 'L1') throw new Error('Only L1 agents can escalate tickets');

    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    if (ticket.current_level === 2) throw new Error('Ticket is already at L2');

    return ticketRepository.escalate(ticketId);
  }

  async assignUser(ticketId, userId) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    return ticketRepository.assignUser(ticketId, userId);
  }

  async softDelete(ticketId) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) throw new Error('Ticket not found');
    await ticketRepository.softDelete(ticketId);
  }
}

export default new TicketService();
