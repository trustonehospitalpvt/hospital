import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import AiConfig from './aiConfig.model';
import { getSessionUser } from '../../middlewares/auth';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    await connectDB();
    let config = await AiConfig.findOne({ key: 'primary' }).lean();
    if (!config) {
      config = {
        key: 'primary',
        dailyListDate: '',
        dailyListDay: '',
        dailyDoctorListText: '',
        customKnowledgeText: '',
        autoBookingEnabled: true,
        autoReplyEnabled: true,
      } as never;
    }
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, config });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to load AI config',
    });
  }
});

router.put('/', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    await connectDB();
    const body = req.body || {};

    const config = await AiConfig.findOneAndUpdate(
      { key: 'primary' },
      {
        $set: {
          key: 'primary',
          dailyListDate: String(body.dailyListDate ?? '').trim(),
          dailyListDay: String(body.dailyListDay ?? '').trim(),
          dailyDoctorListText: String(body.dailyDoctorListText ?? '').trim(),
          customKnowledgeText: String(body.customKnowledgeText ?? '').trim(),
          autoBookingEnabled: Boolean(body.autoBookingEnabled ?? true),
          autoReplyEnabled: Boolean(body.autoReplyEnabled ?? true),
        },
      },
      { upsert: true, new: true }
    ).lean();

    res.json({ ok: true, config });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to save AI config',
    });
  }
});

export const AiConfigRoutes = router;
