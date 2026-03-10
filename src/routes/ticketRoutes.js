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
} from '../controllers/ticketController.js';
import { getComments, createComment } from '../controllers/commentController.js';

const router = Router();

router.use(authenticate);

router.get('/', getAllTickets);
router.get('/:id', getTicketById);
router.post('/', createTicket);
router.patch('/:id/status', updateTicketStatus);
router.patch('/:id/escalate', escalateTicket);
router.patch('/:id/assign', assignTicket);
router.delete('/:id', deleteTicket);

router.get('/:ticketId/comments', getComments);
router.post('/:ticketId/comments', createComment);

export default router;
