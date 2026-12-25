import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import HeroSlide from './heroSlide.model';
import { getSessionUser } from '../../middlewares/auth';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const activeOnly = req.query.active === 'true';
    const query = activeOnly ? { active: true } : {};

    const slides = await HeroSlide.find(query)
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, slides });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch slides',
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

    const titleLine1Bn = String(body.titleLine1Bn || '').trim();
    const imageUrl = String(body.imageUrl || '').trim();

    if (!titleLine1Bn || !imageUrl) {
      res
        .status(400)
        .json({ error: 'Slide title (Bangla) and image are required.' });
      return;
    }

    const count = await HeroSlide.countDocuments();
    const slide = await HeroSlide.create({
      eyebrowBn: String(body.eyebrowBn || '').trim(),
      eyebrowEn: String(body.eyebrowEn || '').trim(),
      titleLine1Bn,
      titleLine1En: String(body.titleLine1En || '').trim(),
      titleLine2Bn: String(body.titleLine2Bn || '').trim(),
      titleLine2En: String(body.titleLine2En || '').trim(),
      subtitleBn: String(body.subtitleBn || '').trim(),
      subtitleEn: String(body.subtitleEn || '').trim(),
      visitingHoursBn: String(body.visitingHoursBn || '').trim(),
      visitingHoursEn: String(body.visitingHoursEn || '').trim(),
      ctaLabelBn: String(body.ctaLabelBn || 'ডাক্তার খুঁজুন').trim(),
      ctaLabelEn: String(body.ctaLabelEn || 'Find a Doctor').trim(),
      ctaHref: String(body.ctaHref || '/doctors').trim(),
      imageUrl,
      imagePublicId: String(body.imagePublicId || '').trim(),
      sortOrder: Number(body.sortOrder ?? count + 1),
      active: Boolean(body.active ?? true),
    });

    res.status(201).json({ ok: true, slide });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to create slide',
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
    const stringFields = [
      'eyebrowBn',
      'eyebrowEn',
      'titleLine1Bn',
      'titleLine1En',
      'titleLine2Bn',
      'titleLine2En',
      'subtitleBn',
      'subtitleEn',
      'visitingHoursBn',
      'visitingHoursEn',
      'ctaLabelBn',
      'ctaLabelEn',
      'ctaHref',
      'imageUrl',
      'imagePublicId',
    ];
    for (const f of stringFields) {
      if (body[f] !== undefined) update[f] = String(body[f]).trim();
    }
    if (body.sortOrder !== undefined) update.sortOrder = Number(body.sortOrder);
    if (body.active !== undefined) update.active = Boolean(body.active);

    const slide = await HeroSlide.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).lean();

    if (!slide) {
      res.status(404).json({ error: 'Slide not found' });
      return;
    }

    res.json({ ok: true, slide });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to update slide',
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
    const deleted = await HeroSlide.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      res.status(404).json({ error: 'Slide not found' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to delete slide',
    });
  }
});

export const HeroSlideRoutes = router;
