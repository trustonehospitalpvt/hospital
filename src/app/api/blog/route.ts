import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import BlogPost from "@/models/BlogPost";
import { getSessionUser } from "@/lib/auth";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  try {
    await connectDB();
    const posts = await BlogPost.find({ published: true })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ ok: true, posts });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();
    const body = await req.json();
    const slug = body.slug
      ? slugify(body.slug)
      : `${slugify(body.title)}-${Date.now().toString().slice(-4)}`;

    const post = await BlogPost.create({
      title: body.title,
      slug,
      category: body.category || "General Health",
      excerpt: body.excerpt,
      content: body.content,
      author: body.author || user.name,
      readTime: body.readTime || "4 min read",
      imageUrl: body.imageUrl,
      imagePublicId: body.imagePublicId || "",
      published: Boolean(body.published ?? true),
    });

    return NextResponse.json({ ok: true, post }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create post" },
      { status: 400 }
    );
  }
}
