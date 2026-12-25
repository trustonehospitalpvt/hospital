import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import DailyDoctorList from './dailyDoctorList.model';
import AiConfig from '../AI/aiConfig.model';
import { getSessionUser } from '../../middlewares/auth';
import {
  formatDailyListEntriesForAi,
  formatIsoToDisplayBn,
  getDhakaTodayIso,
  getWeekdayForIso,
} from '../../utils/date-utils';
import type { DailyDoctorEntryDTO } from '../../types/hospil';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const date = (req.query.date as string | undefined)?.trim();

    if (date) {
      const list = await DailyDoctorList.findOne({ date }).lean();
      res.set('Cache-Control', 'no-store');
      res.json({ ok: true, list: list || null });
      return;
    }

    const lists = await DailyDoctorList.find()
      .sort({ date: -1 })
      .limit(60)
      .lean();

    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, lists });
  } catch (error) {
    res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : 'Failed to fetch daily doctor lists',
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

    const date = String(body.date || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Valid date (YYYY-MM-DD) is required.' });
      return;
    }

    const rawEntries = Array.isArray(body.entries) ? body.entries : [];
    const entries: DailyDoctorEntryDTO[] = rawEntries
      .map((item: Record<string, unknown>, idx: number) => ({
        doctorId: String(item.doctorId || ''),
        name: String(item.name || '').trim(),
        designation: String(item.designation || '').trim(),
        specialty: String(item.specialty || '').trim(),
        department: String(item.department || '').trim(),
        chamberStart: String(item.chamberStart || '14:00').trim(),
        chamberEnd: String(item.chamberEnd || '20:00').trim(),
        imageUrl: String(item.imageUrl || '').trim(),
        phone: String(item.phone || '01895-613801').trim(),
        sortOrder: typeof item.sortOrder === 'number' ? item.sortOrder : idx + 1,
      }))
      .filter((e: DailyDoctorEntryDTO) => e.name.length > 0);

    const styleId = Math.min(12, Math.max(1, Number(body.styleId ?? 1)));
    const published = Boolean(body.published ?? true);

    const list = await DailyDoctorList.findOneAndUpdate(
      { date },
      {
        $set: {
          date,
          titleBn:
            String(body.titleBn || '').trim() ||
            'যে সকল বিশেষজ্ঞ ডাক্তারগণ চেম্বার করবেন।',
          titleEn:
            String(body.titleEn || '').trim() ||
            'Specialist Doctors Available for Chamber',
          styleId,
          footerPhone: String(body.footerPhone || '+8801895613801').trim(),
          note: String(body.note || '').trim(),
          entries,
          published,
        },
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    const today = getDhakaTodayIso();
    if (published && date === today) {
      const weekday = getWeekdayForIso(date);
      await AiConfig.findOneAndUpdate(
        { key: 'primary' },
        {
          $set: {
            key: 'primary',
            dailyListDate: formatIsoToDisplayBn(date),
            dailyListDay: weekday.bn,
            dailyDoctorListText: formatDailyListEntriesForAi(entries, 'bn'),
          },
        },
        { upsert: true }
      );
    }

    res.status(201).json({ ok: true, list });
  } catch (error) {
    res.status(400).json({
      error:
        error instanceof Error
          ? error.message
          : 'Failed to save daily doctor list',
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
    const deleted = await DailyDoctorList.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      res.status(404).json({ error: 'Daily doctor list not found' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    res.status(400).json({
      error:
        error instanceof Error
          ? error.message
          : 'Failed to delete daily doctor list',
    });
  }
});

export const DailyDoctorListRoutes = router;
