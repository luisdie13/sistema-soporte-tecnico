import ticketService from '../services/TicketService.js';

export async function getAllTickets(req, res) {
  try {
    const tickets = await ticketService.getAll(req.user.role);
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function getTicketById(req, res) {
  try {
    const ticket = await ticketService.getById(req.params.id);
    res.json(ticket);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}

export async function createTicket(req, res) {
  try {
    const { productId, assignedUserId, subject, description, type, impact } = req.body;
    if (!productId || !subject || !description || !type || !impact) {
      return res.status(400).json({ message: 'productId, subject, description, type, and impact are required' });
    }
    const ticket = await ticketService.create({ productId, assignedUserId, subject, description, type, impact });
    res.status(201).json(ticket);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function updateTicketStatus(req, res) {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'status is required' });
    const ticket = await ticketService.updateStatus(req.params.id, status, req.user.role);
    res.json(ticket);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function escalateTicket(req, res) {
  try {
    const ticket = await ticketService.escalate(req.params.id, req.user.role);
    res.json(ticket);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function assignTicket(req, res) {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'userId is required' });
    const ticket = await ticketService.assignUser(req.params.id, userId);
    res.json(ticket);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function deleteTicket(req, res) {
  try {
    await ticketService.softDelete(req.params.id);
    res.json({ message: 'Ticket removed' });
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}
