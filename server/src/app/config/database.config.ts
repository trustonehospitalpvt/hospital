import mongoose from 'mongoose';
import config from '.';

function getMongoUri(): string {
  const useProd =
    config.mongo_prod === 'true' ||
    config.node_env === 'production' ||
    Boolean(process.env.VERCEL);

  const uri = (
    useProd
      ? config.mongo_uri_prod || config.mongo_uri_dev
      : config.mongo_uri_dev || config.mongo_uri_prod
  )?.trim();

  if (!uri) {
    throw new Error(
      'Please define MONGO_URI_PROD or MONGO_URI_DEV in server/.env.'
    );
  }
  return uri;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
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
  if (cached.conn && mongoose.connection.readyState === 1) {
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
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}

export async function databaseConnecting(): Promise<typeof mongoose> {
  const conn = await connectDB();
  return conn;
}
