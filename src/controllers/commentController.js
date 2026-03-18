import commentService from '../services/CommentService.js';

/**
 * Controller: getComments
 * Retrieves all comments for a specific ticket
 * @param {Object} req - Express request object with ticket ID in params
 * @param {Object} res - Express response object
 */
export async function getComments(req, res) {
  try {
    const comments = await commentService.getByTicket(req.params.ticketId);
    res.json(comments);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}

/**
 * Controller: createComment
 * Creates a new comment on a ticket with role-based permission checks
 * L2 agents can only comment on escalated tickets
 * @param {Object} req - Express request object with ticket ID in params and comment content in body
 * @param {Object} res - Express response object
 */
export async function createComment(req, res) {
  try {
    const { content } = req.body;
    // Validate that comment content is provided and not empty
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Comment content is required' });
    }
    // Create the comment with user info and role-based validation
    const comment = await commentService.create(
      req.params.ticketId,
      req.user.userId,
      content.trim(),
      req.user.role
    );
    res.status(201).json(comment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
