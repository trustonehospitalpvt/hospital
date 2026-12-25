import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import Notice from './notice.model';
import { getSessionUser } from '../../middlewares/auth';
import { getDhakaTodayIso } from '../../utils/date-utils';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const activeOnly = req.query.active === 'true';

    const query: Record<string, unknown> = {};
    if (activeOnly) {
      const today = getDhakaTodayIso();
      query.active = true;
      query.startDate = { $lte: today };
      query.endDate = { $gte: today };
    }

    const notices = await Notice.find(query)
      .sort({ priority: -1, startDate: -1, createdAt: -1 })
      .lean();

    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, notices });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch notices',
    });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    await connectDB();
    const body = req.body || {};

    const textBn = String(body.textBn || '').trim();
    const startDate = String(body.startDate || '').trim();
    const endDate = String(body.endDate || '').trim();

    if (!textBn || !startDate || !endDate) {
      res
        .status(400)
        .json({ error: 'Notice text, start date, and end date are required.' });
      return;
    }

    if (endDate < startDate) {
      res
        .status(400)
        .json({ error: 'End date must be on or after start date.' });
      return;
    }

    const notice = await Notice.create({
      textBn,
      textEn: String(body.textEn || '').trim(),
      link: String(body.link || '').trim(),
      startDate,
      endDate,
      priority: Number(body.priority ?? 0),
      active: Boolean(body.active ?? true),
    });

    res.status(201).json({ ok: true, notice });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to create notice',
    });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    await connectDB();
    const body = req.body || {};

    const update: Record<string, unknown> = {};
    if (body.textBn !== undefined) update.textBn = String(body.textBn).trim();
    if (body.textEn !== undefined) update.textEn = String(body.textEn).trim();
    if (body.link !== undefined) update.link = String(body.link).trim();
    if (body.startDate !== undefined) update.startDate = String(body.startDate).trim();
    if (body.endDate !== undefined) update.endDate = String(body.endDate).trim();
    if (body.priority !== undefined) update.priority = Number(body.priority);
    if (body.active !== undefined) update.active = Boolean(body.active);

    if (
      typeof update.startDate === 'string' &&
      typeof update.endDate === 'string' &&
      update.endDate < update.startDate
    ) {
      res
        .status(400)
        .json({ error: 'End date must be on or after start date.' });
      return;
    }

    const notice = await Notice.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).lean();

    if (!notice) {
      res.status(404).json({ error: 'Notice not found' });
      return;
    }

    res.json({ ok: true, notice });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to update notice',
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
    const deleted = await Notice.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      res.status(404).json({ error: 'Notice not found' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to delete notice',
    });
  }
});

export const NoticeRoutes = router;
