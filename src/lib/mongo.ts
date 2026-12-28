import { MongoClient, Db } from "mongodb";

/**
 * Singleton MongoDB connection helpers.
 *
 * Next.js dev server hot-reloads modules on every save, so the client is cached
 * on `globalThis` to avoid exhausting the connection pool with duplicate clients.
 * Both Better Auth (Next.js) and Express share the same database/collection names.
 */
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error(
    "Missing MONGODB_URI environment variable. Add it to .env.local (never commit it)."
  );
}

const DB_NAME = process.env.DB_NAME || "vitaldrop";

type GlobalWithMongo = typeof globalThis & {
  __vitaldropMongoClient?: MongoClient;
};

const globalWithMongo = globalThis as GlobalWithMongo;

function getMongoClient(): MongoClient {
  if (!globalWithMongo.__vitaldropMongoClient) {
    globalWithMongo.__vitaldropMongoClient = new MongoClient(MONGODB_URI as string);
  }
  return globalWithMongo.__vitaldropMongoClient;
}

/** Shared MongoClient instance (safe across dev hot-reloads). */
export const mongoClient: MongoClient = getMongoClient();

/** The single database both Better Auth and Express read/write. */
export const db: Db = mongoClient.db(DB_NAME);

let connectionPromise: Promise<MongoClient> | null = null;

/**
 * Explicitly opens the connection (idempotent). The driver also connects lazily
 * on the first operation, so this is only needed when we want to fail fast.
 */
export function connectMongo(): Promise<MongoClient> {
  if (!connectionPromise) {
    connectionPromise = mongoClient.connect().catch((error: unknown) => {
      connectionPromise = null; // allow retry on next call
      throw error;
    });
  }
  return connectionPromise;
}
