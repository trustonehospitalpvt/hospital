import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import ContactMessage from './contact.model';
import { getSessionUser } from '../../middlewares/auth';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    await connectDB();
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    res.json({ ok: true, messages });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch messages',
    });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const body = req.body || {};
    if (!body.name || !body.email || !body.subject || !body.message) {
      res
        .status(400)
        .json({ error: 'Name, email, subject, and message are required.' });
      return;
    }

    const msg = await ContactMessage.create({
      name: body.name,
      email: body.email,
      phone: body.phone || '',
      subject: body.subject,
      message: body.message,
      status: 'unread',
    });

    res.status(201).json({ ok: true, contactMessage: msg });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to send message',
    });
  }
});

router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    await connectDB();
    const updated = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body?.status || 'read' },
      { new: true }
    );
    if (!updated) {
      res.status(404).json({ error: 'Message not found' });
      return;
    }
    res.json({ ok: true, contactMessage: updated });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to update message',
    });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    await connectDB();
    const deleted = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Message not found' });
      return;
    }
    res.json({ ok: true, deleted: req.params.id });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to delete message',
    });
  }
});

export const ContactRoutes = router;
