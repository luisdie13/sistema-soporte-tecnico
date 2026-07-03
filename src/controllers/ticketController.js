import ticketService from '../services/TicketService.js';
import commentRepository from '../repositories/commentRepository.js';
import pdfService from '../services/PdfService.js';

/**
 * Controller: getAllTickets
 * Retrieves all tickets based on user role (L1 sees all, L2 sees only escalated tickets)
 * @param {Object} req - Express request object with authenticated user
 * @param {Object} res - Express response object
 */
export async function getAllTickets(req, res) {
  try {
    const tickets = await ticketService.getAll(req.user.role);
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Controller: getTicketById
 * Retrieves a single ticket by its ID
 * @param {Object} req - Express request object with ticket ID in params
 * @param {Object} res - Express response object
 */
export async function getTicketById(req, res) {
  try {
    const ticket = await ticketService.getById(req.params.id);
    res.json(ticket);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}

/**
 * Controller: createTicket
 * Creates a new support ticket with product, subject, description, type, and impact
 * @param {Object} req - Express request object with ticket details in body
 * @param {Object} res - Express response object
 */
export async function createTicket(req, res) {
  try {
    const { productId, assignedUserId, subject, description, type, impact } = req.body;
    // Validate required fields
    if (!productId || !subject || !description || !type || !impact) {
      return res.status(400).json({ message: 'productId, subject, description, type, and impact are required' });
    }
    // Create the ticket and return the created record
    const ticket = await ticketService.create({ productId, assignedUserId, subject, description, type, impact });
    res.status(201).json(ticket);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

/**
 * Controller: updateTicketStatus
 * Updates the status of a ticket (OPEN, IN_PROGRESS, ESCALATED, CLOSED)
 * @param {Object} req - Express request object with ticket ID and new status in body
 * @param {Object} res - Express response object
 */
export async function updateTicketStatus(req, res) {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'status is required' });
    // Update status with role-based permission checks
    const ticket = await ticketService.updateStatus(req.params.id, status, req.user.role);
    res.json(ticket);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

/**
 * Controller: escalateTicket
 * Escalates a ticket from L1 to L2 support level
 * @param {Object} req - Express request object with ticket ID in params
 * @param {Object} res - Express response object
 */
export async function escalateTicket(req, res) {
  try {
    const ticket = await ticketService.escalate(req.params.id, req.user.role);
    res.json(ticket);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

/**
 * Controller: assignTicket
 * Assigns a ticket to a specific support agent (user)
 * @param {Object} req - Express request object with ticket ID and user ID in body
 * @param {Object} res - Express response object
 */
export async function assignTicket(req, res) {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'userId is required' });
    // Assign ticket to the specified user
    const ticket = await ticketService.assignUser(req.params.id, userId);
    res.json(ticket);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

/**
 * Controller: deleteTicket
 * Soft-deletes a ticket (marks as deleted without removing from database)
 * @param {Object} req - Express request object with ticket ID in params
 * @param {Object} res - Express response object
 */
export async function deleteTicket(req, res) {
  try {
    await ticketService.softDelete(req.params.id);
    res.json({ message: 'Ticket removed' });
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}

export async function downloadReport(req, res) {
  try {
    const ticket = await ticketService.getById(req.params.id);
    const comments = await commentRepository.findByTicket(req.params.id);
    const buffer = await pdfService.generateTicketReport(ticket, comments);

    const shortId = req.params.id.split('-')[0].toUpperCase();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="ticket-${shortId}.pdf"`);
    res.send(buffer);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}
