import { Router, Request, Response } from 'express';
import config from '../../config';
import { connectDB } from '../../config/database.config';
import Doctor from '../Doctor/doctor.model';
import Service from '../Service/service.model';
import Appointment from '../Appointment/appointment.model';
import BlogPost from '../Blog/blog.model';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    await connectDB();
    const [doctors, services, appointments, blogs] = await Promise.all([
      Doctor.countDocuments(),
      Service.countDocuments(),
      Appointment.countDocuments(),
      BlogPost.countDocuments(),
    ]);

    res.json({
      ok: true,
      message: config.wel_come_message,
      database: {
        connected: true,
        mode: config.mongo_prod === 'true' ? 'production' : 'development',
        counts: { doctors, services, appointments, blogs },
      },
      cloudinary: {
        configured: Boolean(
          config.cloudinary_cloud_name &&
            config.cloudinary_api_key &&
            config.cloudinary_api_secret
        ),
        cloudName: config.cloudinary_cloud_name || null,
      },
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Health check failed',
    });
  }
});

export const HealthRoutes = router;
