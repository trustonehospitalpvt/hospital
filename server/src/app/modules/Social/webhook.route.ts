import { Router, Request, Response } from 'express';
import {
  getMetaWebhookVerifyToken,
  handleSocialIncomingMessage,
  verifyMetaSignature,
} from './social-messaging';

const router = Router();

// Facebook Messenger Webhook Verification
router.get('/facebook', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  const verifyToken = getMetaWebhookVerifyToken();

  if (mode === 'subscribe' && verifyToken && token === verifyToken) {
    res.status(200).type('text/plain').send(String(challenge || 'OK'));
    return;
  }

  res.status(403).json({
    error: 'Webhook verification failed. Check META_WEBHOOK_VERIFY_TOKEN.',
  });
});

// Incoming Facebook Messenger Messages
router.post('/facebook', async (req: Request, res: Response) => {
  const rawBody = req.rawBody ?? JSON.stringify(req.body || {});
  const signature = req.get('x-hub-signature-256');

  if (!verifyMetaSignature(rawBody, signature)) {
    res.status(401).json({ error: 'Invalid signature' });
    return;
  }

  try {
    const body = req.body as {
      object?: string;
      entry?: Array<{
        id?: string;
        messaging?: Array<{
          sender?: { id?: string };
          recipient?: { id?: string };
          message?: { text?: string; is_echo?: boolean };
          postback?: { payload?: string; title?: string };
        }>;
      }>;
    };

    if (body?.object !== 'page') {
      res.json({ ok: true, ignored: true });
      return;
    }

    const jobs: Promise<unknown>[] = [];

    for (const entry of body.entry || []) {
      const pageId = entry.id || '';
      for (const event of entry.messaging || []) {
        if (event.message?.is_echo) continue;
        const senderId = event.sender?.id || '';
        const text =
          event.message?.text?.trim() ||
          event.postback?.title?.trim() ||
          event.postback?.payload?.trim() ||
          '';

        if (!senderId || !text) continue;

        jobs.push(
          handleSocialIncomingMessage({
            platform: 'facebook',
            senderId,
            text,
            pageId,
          }).catch((err) => {
            console.error('Facebook Messenger auto-reply error:', err);
          })
        );
      }
    }

    await Promise.allSettled(jobs);
    res.json({ ok: true });
  } catch (error) {
    console.error('Facebook webhook parse error:', error);
    res.json({ ok: true });
  }
});

// WhatsApp Webhook Verification
router.get('/whatsapp', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  const verifyToken = getMetaWebhookVerifyToken();

  if (mode === 'subscribe' && verifyToken && token === verifyToken) {
    res.status(200).type('text/plain').send(String(challenge || 'OK'));
    return;
  }

  res.status(403).json({
    error: 'Webhook verification failed. Check META_WEBHOOK_VERIFY_TOKEN.',
  });
});

// Incoming WhatsApp Cloud API Messages
router.post('/whatsapp', async (req: Request, res: Response) => {
  const rawBody = req.rawBody ?? JSON.stringify(req.body || {});
  const signature = req.get('x-hub-signature-256');

  if (!verifyMetaSignature(rawBody, signature)) {
    res.status(401).json({ error: 'Invalid signature' });
    return;
  }

  try {
    const body = req.body as {
      object?: string;
      entry?: Array<{
        changes?: Array<{
          field?: string;
          value?: {
            messages?: Array<{
              from?: string;
              type?: string;
              text?: { body?: string };
              interactive?: {
                button_reply?: { title?: string };
                list_reply?: { title?: string };
              };
            }>;
          };
        }>;
      }>;
    };

    const jobs: Promise<unknown>[] = [];

    for (const entry of body?.entry || []) {
      for (const change of entry.changes || []) {
        if (change.field && change.field !== 'messages') continue;
        for (const msg of change.value?.messages || []) {
          const from = msg.from || '';
          const text =
            msg.text?.body?.trim() ||
            msg.interactive?.button_reply?.title?.trim() ||
            msg.interactive?.list_reply?.title?.trim() ||
            '';

          if (!from || !text) continue;

          jobs.push(
            handleSocialIncomingMessage({
              platform: 'whatsapp',
              senderId: from,
              text,
            }).catch((err) => {
              console.error('WhatsApp auto-reply error:', err);
            })
          );
        }
      }
    }

    await Promise.allSettled(jobs);
    res.json({ ok: true });
  } catch (error) {
    console.error('WhatsApp webhook parse error:', error);
    res.json({ ok: true });
  }
});

export const WebhookRoutes = router;
