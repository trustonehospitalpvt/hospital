import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import Service from './service.model';
import { getSessionUser } from '../../middlewares/auth';
import { deleteFromCloudinary } from '../../utils/cloudinary';

const router = Router();

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

router.get('/', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const department = req.query.department as string | undefined;
    const filter: Record<string, unknown> = {};
    if (department && department !== 'All') {
      filter.department = department;
    }
    const services = await Service.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ ok: true, services });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch services',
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
    const slug = body.slug
      ? slugify(body.slug)
      : `${slugify(body.title)}-${Date.now().toString().slice(-4)}`;

    const features = Array.isArray(body.features)
      ? body.features
      : typeof body.features === 'string'
        ? body.features
            .split(',')
            .map((s: string) => s.trim())
            .filter(Boolean)
        : [];

    const service = await Service.create({
      title: body.title,
      slug,
      department: body.department,
      shortDescription: body.shortDescription,
      description: body.description || body.shortDescription,
      icon: body.icon || 'Stethoscope',
      priceRange: body.priceRange || '$60 - $250',
      features,
      imageUrl: body.imageUrl,
      imagePublicId: body.imagePublicId || '',
      featured: Boolean(body.featured ?? true),
    });

    res.status(201).json({ ok: true, service });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to create service',
    });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const service = await Service.findById(req.params.id).lean();
    if (!service) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }
    res.json({ ok: true, service });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch service',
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

    if (typeof body.features === 'string') {
      body.features = body.features
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);
    }

    const service = await Service.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    });
    if (!service) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }
    res.json({ ok: true, service });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to update service',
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
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }
    if (service.imagePublicId) {
      await deleteFromCloudinary(service.imagePublicId).catch(() => {});
    }
    res.json({ ok: true, deleted: req.params.id });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to delete service',
    });
  }
});

export const ServiceRoutes = router;
