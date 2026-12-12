import { NextRequest, NextResponse } from "next/server";
import {
  deleteFromCloudinary,
  listCloudinaryImages,
  uploadBufferToCloudinary,
  uploadUrlToCloudinary,
} from "@/lib/cloudinary";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const prefix = req.nextUrl.searchParams.get("prefix") || "hospil";
    const images = await listCloudinaryImages(prefix);
    return NextResponse.json({ ok: true, images });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to list Cloudinary images",
      },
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

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const folder = String(formData.get("folder") || "hospil/uploads");

      if (!file || !(file instanceof File)) {
        return NextResponse.json(
          { error: "Image file is required." },
          { status: 400 }
        );
      }

      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "Only image files are allowed." },
          { status: 400 }
        );
      }

      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Image must be smaller than 10MB." },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const uploaded = await uploadBufferToCloudinary(buffer, folder);
      return NextResponse.json({ ok: true, image: uploaded }, { status: 201 });
    }

    const body = await req.json();
    if (!body?.imageUrl) {
      return NextResponse.json(
        { error: "Provide an image file or imageUrl." },
        { status: 400 }
      );
    }

    const uploaded = await uploadUrlToCloudinary(
      String(body.imageUrl),
      String(body.folder || "hospil/uploads")
    );
    return NextResponse.json({ ok: true, image: uploaded }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to upload image to Cloudinary",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const publicId = req.nextUrl.searchParams.get("publicId");
    if (!publicId) {
      return NextResponse.json(
        { error: "publicId query parameter is required." },
        { status: 400 }
      );
    }

    await deleteFromCloudinary(publicId);
    return NextResponse.json({ ok: true, deleted: publicId });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete image from Cloudinary",
      },
      { status: 500 }
    );
  }
}
