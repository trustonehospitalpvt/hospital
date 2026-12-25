import { Router, Request, Response } from 'express';
import { processPatientMessage, type ChatContext } from './chatbot';
import type { ChatHistoryTurn } from './gemini';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const context = (body?.context || {}) as ChatContext;
    const selectedDate =
      typeof body?.selectedDate === 'string' ? body.selectedDate.trim() : undefined;
    const history: ChatHistoryTurn[] = Array.isArray(body?.history)
      ? body.history
          .filter(
            (item: unknown): item is ChatHistoryTurn =>
              Boolean(item) &&
              typeof item === 'object' &&
              ((item as ChatHistoryTurn).role === 'user' ||
                (item as ChatHistoryTurn).role === 'assistant') &&
              typeof (item as ChatHistoryTurn).text === 'string'
          )
          .slice(-10)
      : [];

    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const result = await processPatientMessage(
      message,
      context,
      selectedDate,
      history
    );
    res.json({ ok: true, ...result });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to process chat message.',
    });
  }
});

export const ChatRoutes = router;
