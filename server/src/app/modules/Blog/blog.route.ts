import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import BlogPost from './blog.model';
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

router.get('/', async (_req: Request, res: Response) => {
  try {
    await connectDB();
    const posts = await BlogPost.find({ published: true })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ ok: true, posts });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to fetch posts',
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

    const post = await BlogPost.create({
      title: body.title,
      slug,
      category: body.category || 'General Health',
      excerpt: body.excerpt,
      content: body.content,
      author: body.author || user.name,
      readTime: body.readTime || '4 min read',
      imageUrl: body.imageUrl,
      imagePublicId: body.imagePublicId || '',
      published: Boolean(body.published ?? true),
    });

    res.status(201).json({ ok: true, post });
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Failed to create post',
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
    const deleted = await BlogPost.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }
    if (deleted.imagePublicId) {
      await deleteFromCloudinary(deleted.imagePublicId).catch(() => {});
    }
    res.json({ ok: true, deleted: req.params.id });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to delete post',
    });
  }
});

export const BlogRoutes = router;
