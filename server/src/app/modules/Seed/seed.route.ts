import { Router, Request, Response } from 'express';
import { seedDatabase } from '../../DB/seed';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const force = Boolean(req.body?.force);
    const doctorsOnly = Boolean(req.body?.doctorsOnly);
    const summary = await seedDatabase({ force, doctorsOnly });
    res.json({ ok: true, summary });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to seed database',
    });
  }
});

export const SeedRoutes = router;
