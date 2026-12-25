import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import {
  deleteFromCloudinary,
  listCloudinaryImages,
  uploadBufferToCloudinary,
  uploadUrlToCloudinary,
} from '../../utils/cloudinary';
import { getSessionUser } from '../../middlewares/auth';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image files are allowed.'));
      return;
    }
    cb(null, true);
  },
});

router.get('/', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const prefix = (req.query.prefix as string | undefined) || 'hospil';
    const images = await listCloudinaryImages(prefix);
    res.json({ ok: true, images });
  } catch (error) {
    res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : 'Failed to list Cloudinary images',
    });
  }
});

router.post(
  '/',
  (req: Request, res: Response, next: NextFunction) => {
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
      upload.single('file')(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: err.message || 'Invalid file upload' });
          return;
        }
        next();
      });
      return;
    }
    next();
  },
  async (req: Request, res: Response) => {
    try {
      const user = getSessionUser(req);
      if (!user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      if (req.file) {
        const folder = String(req.body?.folder || 'hospil/uploads');
        const uploaded = await uploadBufferToCloudinary(req.file.buffer, folder);
        res.status(201).json({ ok: true, image: uploaded });
        return;
      }

      const contentType = req.headers['content-type'] || '';
      if (contentType.includes('multipart/form-data')) {
        res.status(400).json({ error: 'Image file is required.' });
        return;
      }

      if (!req.body?.imageUrl) {
        res.status(400).json({ error: 'Provide an image file or imageUrl.' });
        return;
      }

      const uploaded = await uploadUrlToCloudinary(
        String(req.body.imageUrl),
        String(req.body.folder || 'hospil/uploads')
      );
      res.status(201).json({ ok: true, image: uploaded });
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to upload image to Cloudinary',
      });
    }
  }
);

router.delete('/', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const publicId = req.query.publicId as string | undefined;
    if (!publicId) {
      res.status(400).json({ error: 'publicId query parameter is required.' });
      return;
    }
    await deleteFromCloudinary(publicId);
    res.json({ ok: true, deleted: publicId });
  } catch (error) {
    res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : 'Failed to delete image from Cloudinary',
    });
  }
});

export const UploadRoutes = router;
