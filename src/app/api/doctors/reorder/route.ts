import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Doctor from "@/models/Doctor";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const orderedIds: unknown = body?.orderedIds;

    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return NextResponse.json(
        { error: "orderedIds must be a non-empty array." },
        { status: 400 }
      );
    }

    await connectDB();

    const ops = orderedIds
      .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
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
      return NextResponse.json(
        { error: "No valid doctor IDs provided." },
        { status: 400 }
      );
    }

    // Use native MongoDB collection bulkWrite so HMR-cached Mongoose strict schemas never strip sortOrder
    const bulkResult = await Doctor.collection.bulkWrite(ops, { ordered: true });

    const freshDocs = await Doctor.collection
      .find({ deleted: { $ne: true } })
      .toArray();

    freshDocs.sort((a, b) => {
      const orderA = typeof a.sortOrder === "number" ? a.sortOrder : 9999;
      const orderB = typeof b.sortOrder === "number" ? b.sortOrder : 9999;
      if (orderA !== orderB) return orderA - orderB;
      return String(a._id).localeCompare(String(b._id));
    });

    revalidatePath("/");
    revalidatePath("/doctors");
    revalidatePath("/appointment");
    revalidatePath("/admin");

    return NextResponse.json({
      ok: true,
      matched: bulkResult.matchedCount,
      modified: bulkResult.modifiedCount,
      doctors: JSON.parse(JSON.stringify(freshDocs)),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to reorder doctors",
      },
      { status: 500 }
    );
  }
}
