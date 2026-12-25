import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { connectDB } from '../../config/database.config';
import Doctor from './doctor.model';
import { getSessionUser } from '../../middlewares/auth';
import { deleteFromCloudinary } from '../../utils/cloudinary';
import { HOSPITAL_INFO, seedDatabase } from '../../DB/seed';

const router = Router();

function buildDoctorQuery(id: string) {
  const decoded = decodeURIComponent(id);
  return mongoose.Types.ObjectId.isValid(decoded)
    ? { _id: decoded }
    : { slugKey: decoded };
}

router.get('/', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const department = req.query.department as string | undefined;
    const search = (req.query.search as string | undefined)?.trim();
    const featured = req.query.featured as string | undefined;

    const filter: Record<string, unknown> = { deleted: { $ne: true } };
    if (department && department !== 'All') {
      filter.department = department;
    }
    if (featured === 'true') {
      filter.featured = true;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialty: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
        { qualification: { $regex: search, $options: 'i' } },
      ];
    }

    let doctors = await Doctor.find(filter).lean();

    if (doctors.length === 0 && !department && !search && featured !== 'true') {
      const total = await Doctor.countDocuments({ deleted: { $ne: true } });
      if (total === 0) {
        await seedDatabase({ doctorsOnly: true });
        doctors = await Doctor.find(filter).lean();
      }
    }

    doctors.sort((a, b) => {
      const orderA = typeof a.sortOrder === 'number' ? a.sortOrder : 9999;
      const orderB = typeof b.sortOrder === 'number' ? b.sortOrder : 9999;
      if (orderA !== orderB) return orderA - orderB;
      return String(a._id).localeCompare(String(b._id));
    });

    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, doctors });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch doctors',
    });
  }
});

// Must come BEFORE /:id
router.patch('/reorder', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const orderedIds: unknown = req.body?.orderedIds;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      res.status(400).json({ error: 'orderedIds must be a non-empty array.' });
      return;
    }

    await connectDB();

    const ops = orderedIds
      .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
      .map((id, index) => {
        const filter = mongoose.Types.ObjectId.isValid(id)
          ? { _id: new mongoose.Types.ObjectId(id) }
          : { slugKey: id };
        return {
          updateOne: {
            filter,
            update: { $set: { sortOrder: index + 1 } },
          },
        };
      });

    if (ops.length === 0) {
      res.status(400).json({ error: 'No valid doctor IDs provided.' });
      return;
    }

    const bulkResult = await Doctor.collection.bulkWrite(ops, { ordered: true });
    const freshDocs = await Doctor.collection
      .find({ deleted: { $ne: true } })
      .toArray();

    freshDocs.sort((a, b) => {
      const orderA = typeof a.sortOrder === 'number' ? a.sortOrder : 9999;
      const orderB = typeof b.sortOrder === 'number' ? b.sortOrder : 9999;
      if (orderA !== orderB) return orderA - orderB;
      return String(a._id).localeCompare(String(b._id));
    });

    res.json({
      ok: true,
      matched: bulkResult.matchedCount,
      modified: bulkResult.modifiedCount,
      doctors: JSON.parse(JSON.stringify(freshDocs)),
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to reorder doctors',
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

    const baseSlug = String(body.name || 'doctor')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slugKey = body.slugKey || `${baseSlug || 'doctor'}-${Date.now().toString(36)}`;

    const chamberDays = body.chamberDays || '';
    const chamberTime = body.chamberTime || '';
    const availability =
      body.availability ||
      (chamberDays && chamberTime
        ? `${chamberDays} · ${chamberTime}`
        : chamberDays || chamberTime || 'প্রতিদিন (শুক্রবার ব্যতীত)');

    const lastDoctor = await Doctor.findOne({ deleted: { $ne: true } })
      .sort({ sortOrder: -1 })
      .select('sortOrder')
      .lean();
    const totalDoctors = await Doctor.countDocuments({ deleted: { $ne: true } });
    const nextSortOrder =
      lastDoctor &&
      typeof lastDoctor.sortOrder === 'number' &&
      lastDoctor.sortOrder < 9000
        ? lastDoctor.sortOrder + 1
        : totalDoctors + 1;

    const doctor = await Doctor.create({
      slugKey,
      deleted: false,
      sortOrder: typeof body.sortOrder === 'number' ? body.sortOrder : nextSortOrder,
      name: body.name,
      specialty: body.specialty,
      department: body.department,
      qualification: body.qualification,
      credentials: Array.isArray(body.credentials) ? body.credentials : [],
      experienceYears: Number(body.experienceYears ?? 5),
      consultationFee: Number(body.consultationFee ?? 0),
      rating: Number(body.rating ?? 4.9),
      bio: body.bio,
      availability,
      chamberDays,
      chamberTime,
      scheduleNote: body.scheduleNote || '',
      hospitalName: body.hospitalName || HOSPITAL_INFO.name,
      hospitalAddress: body.hospitalAddress || HOSPITAL_INFO.address,
      phone: body.phone || HOSPITAL_INFO.hotline,
      email: body.email || HOSPITAL_INFO.email,
      imageUrl: body.imageUrl,
      imagePublicId: body.imagePublicId || '',
      featured: Boolean(body.featured ?? true),
    });

    res.status(201).json({ ok: true, doctor });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to create doctor',
    });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const doctor = await Doctor.findOne({
      ...buildDoctorQuery(req.params.id),
      deleted: { $ne: true },
    }).lean();
    if (!doctor) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }
    res.json({ ok: true, doctor });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch doctor',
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

    const chamberDays = body.chamberDays ?? '';
    const chamberTime = body.chamberTime ?? '';
    const availability =
      body.availability ||
      (chamberDays && chamberTime
        ? `${chamberDays} · ${chamberTime}`
        : chamberDays || chamberTime || 'প্রতিদিন (শুক্রবার ব্যতীত)');

    const updatePayload = {
      name: body.name,
      specialty: body.specialty,
      department: body.department,
      qualification: body.qualification,
      credentials: Array.isArray(body.credentials) ? body.credentials : [],
      experienceYears: Number(body.experienceYears ?? 5),
      consultationFee: Number(body.consultationFee ?? 0),
      rating: Number(body.rating ?? 4.9),
      bio: body.bio,
      availability,
      chamberDays,
      chamberTime,
      scheduleNote: body.scheduleNote ?? '',
      hospitalName: body.hospitalName || HOSPITAL_INFO.name,
      hospitalAddress: body.hospitalAddress || HOSPITAL_INFO.address,
      phone: body.phone || HOSPITAL_INFO.hotline,
      email: body.email || HOSPITAL_INFO.email,
      imageUrl: body.imageUrl,
      imagePublicId: body.imagePublicId ?? '',
      featured: Boolean(body.featured ?? true),
    };

    const doctor = await Doctor.findOneAndUpdate(
      buildDoctorQuery(req.params.id),
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    if (!doctor) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }

    res.json({ ok: true, doctor });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to update doctor',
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
    const doctor = await Doctor.findOneAndDelete(buildDoctorQuery(req.params.id));
    if (!doctor) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }
    if (doctor.imagePublicId) {
      await deleteFromCloudinary(doctor.imagePublicId).catch(() => {});
    }
    res.json({ ok: true, deleted: req.params.id });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to delete doctor',
    });
  }
});

export const DoctorRoutes = router;
