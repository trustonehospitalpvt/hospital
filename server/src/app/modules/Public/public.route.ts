import { Router, Request, Response } from 'express';
import { getPublicHomeData } from '../Doctor/doctor.service';

const router = Router();

router.get('/home', async (_req: Request, res: Response) => {
  try {
    const data = await getPublicHomeData();
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, ...data });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to load home data',
    });
  }
});

export const PublicRoutes = router;
