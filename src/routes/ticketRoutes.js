import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  getAllTickets,
  getTicketById,
  createTicket,
  updateTicketStatus,
  escalateTicket,
  assignTicket,
  deleteTicket,
  downloadReport,
} from '../controllers/ticketController.js';
import { getComments, createComment } from '../controllers/commentController.js';

const router = Router();

// All ticket routes require authentication
router.use(authenticate);

/**
 * GET /api/tickets
 * Retrieves all tickets (role-based: L1 sees all, L2 sees escalated only)
 */
router.get('/', getAllTickets);

/**
 * GET /api/tickets/:id
 * Retrieves a specific ticket by ID with full details
 */
router.get('/:id', getTicketById);

/**
 * POST /api/tickets
 * Creates a new ticket with product, subject, description, type, and impact
 */
router.post('/', createTicket);

/**
 * PATCH /api/tickets/:id/status
 * Updates the status of a ticket (OPEN, IN_PROGRESS, ESCALATED, CLOSED)
 */
router.patch('/:id/status', updateTicketStatus);

/**
 * PATCH /api/tickets/:id/escalate
 * Escalates a ticket from L1 to L2 support level (L1 agents only)
 */
router.patch('/:id/escalate', escalateTicket);

/**
 * PATCH /api/tickets/:id/assign
 * Assigns a ticket to a specific support agent
 */
router.patch('/:id/assign', assignTicket);

/**
 * DELETE /api/tickets/:id
 * Soft-deletes a ticket (marks as deleted without removing from database)
 */
router.delete('/:id', deleteTicket);

/**
 * GET /api/tickets/:id/report
 * Generates and downloads a PDF report for a ticket
 */
router.get('/:id/report', downloadReport);

/**
 * GET /api/tickets/:ticketId/comments
 * Retrieves all comments for a specific ticket
 */
router.get('/:ticketId/comments', getComments);

/**
 * POST /api/tickets/:ticketId/comments
 * Creates a new comment on a ticket (with role-based restrictions)
 */
router.post('/:ticketId/comments', createComment);

export default router;
