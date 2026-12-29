import { MongoClient, Db, type MongoClientOptions } from "mongodb";

/**
 * Serverless-safe MongoDB connection helpers.
 *
 * Vercel lambda instances freeze between invocations and a cached topology can
 * end up closed (`MongoTopologyClosedError: Topology is closed`), so nothing
 * here is connected at module import time or during `next build`:
 *
 * - `ensureMongoConnected()` is the single entry point. It connects lazily,
 *   caches the client + in-flight connect promise on `globalThis` (shared
 *   across requests and Next.js dev hot-reloads), and health-checks the cached
 *   topology with `ping: 1` on every request.
 * - If `connect()` or `ping` throws, the dead client/promise is discarded and
 *   a fresh `MongoClient` is created, connected, cached, and reported back
 *   with `recreated: true` so callers (e.g. Better Auth) can rebuild anything
 *   bound to the previous client.
 * - Both Better Auth (Next.js) and Express read/write the same database.
 */

const DB_NAME = process.env.DB_NAME || "vitaldrop";

const MONGO_CLIENT_OPTIONS: MongoClientOptions = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 10000,
  maxIdleTimeMS: 10000,
};

type GlobalWithMongo = typeof globalThis & {
  __vitaldropMongoClient?: MongoClient;
  __vitaldropMongoConnectPromise?: Promise<MongoClient>;
};

const globalWithMongo = globalThis as GlobalWithMongo;

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "Missing MONGODB_URI environment variable. Add it to .env.local (never commit it)."
    );
  }
  return uri;
}

/** Verifies the topology is actually alive (`MongoTopologyClosedError` throws here). */
async function ping(client: MongoClient): Promise<void> {
  await client.db(DB_NAME).command({ ping: 1 });
}

/**
 * Returns a connected, healthy `MongoClient` + `Db`.
 *
 * @param recreated `true` when the returned client is brand new (first
 * connection or a dead client was replaced). Cached consumers must rebuild
 * adapters bound to the previous client in that case.
 */
export async function ensureMongoConnected(): Promise<{
  client: MongoClient;
  db: Db;
  recreated: boolean;
}> {
  let lastError: unknown;

  // Bounded retries: each pass either proves the cached client healthy or
  // discards it; a fresh install only fails by throwing (no loop).
  for (let attempt = 0; attempt < 3; attempt++) {
    const cached = globalWithMongo.__vitaldropMongoClient;
    const cachedConnect = globalWithMongo.__vitaldropMongoConnectPromise;

    if (cached && cachedConnect) {
      try {
        await cachedConnect;
        await ping(cached);
        return { client: cached, db: cached.db(DB_NAME), recreated: false };
      } catch (error) {
        lastError = error;
        // Only the request that still sees the dead client discards it, so a
        // fresh client installed meanwhile is never clobbered.
        if (globalWithMongo.__vitaldropMongoClient === cached) {
          globalWithMongo.__vitaldropMongoClient = undefined;
          globalWithMongo.__vitaldropMongoConnectPromise = undefined;
          try {
            await cached.close();
          } catch {
            // Already closed — nothing to do.
          }
        }
        console.warn(
          "[mongo] Cached MongoClient is unusable; recreating it.",
          error
        );
        continue; // re-read globals: another request may have installed a live client
      }
    }

    // No cached client → install a fresh one. No `await` before the
    // assignment, so concurrent requests share this connect promise.
    const client = new MongoClient(getMongoUri(), MONGO_CLIENT_OPTIONS);
    const connectPromise = client.connect();
    globalWithMongo.__vitaldropMongoClient = client;
    globalWithMongo.__vitaldropMongoConnectPromise = connectPromise;

    try {
      await connectPromise;
      await ping(client);
      return { client, db: client.db(DB_NAME), recreated: true };
    } catch (error) {
      lastError = error;
      if (globalWithMongo.__vitaldropMongoClient === client) {
        globalWithMongo.__vitaldropMongoClient = undefined;
        globalWithMongo.__vitaldropMongoConnectPromise = undefined;
      }
      try {
        await client.close();
      } catch {
        // Nothing to clean up.
      }
      throw error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Unable to establish a MongoDB connection.");
}
