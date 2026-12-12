import mongoose from "mongoose";

function getMongoUri(): string {
  const useProd = process.env.MONGO_PROD === "true";
  const uri = useProd
    ? process.env.MONGO_URI_PROD || process.env.MONGO_URI_DEV
    : process.env.MONGO_URI_DEV || process.env.MONGO_URI_PROD;

  if (!uri) {
    throw new Error(
      "Please define MONGO_URI_PROD or MONGO_URI_DEV in your .env.local file."
    );
  }
  return uri;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const uri = getMongoUri();
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
