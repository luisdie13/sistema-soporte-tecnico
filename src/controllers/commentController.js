import commentService from '../services/CommentService.js';

export async function getComments(req, res) {
  try {
    const comments = await commentService.getByTicket(req.params.ticketId);
    res.json(comments);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
}

export async function createComment(req, res) {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Comment content is required' });
    }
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
