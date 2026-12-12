import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBlogPost extends Document {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  author: string;
  readTime: string;
  imageUrl: string;
  imagePublicId?: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BlogPostSchema = new Schema<IBlogPost>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    category: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    author: { type: String, default: "Hospil Editorial Team" },
    readTime: { type: String, default: "4 min read" },
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, default: "" },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const BlogPost: Model<IBlogPost> =
  mongoose.models.HospilBlogPost ||
  mongoose.model<IBlogPost>("HospilBlogPost", BlogPostSchema);

export default BlogPost;
