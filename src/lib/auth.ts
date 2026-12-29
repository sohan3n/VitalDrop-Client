import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import type { Db, MongoClient } from "mongodb";
import { ensureMongoConnected } from "./mongo";

const baseURL = process.env.BETTER_AUTH_URL;

const stripTrailingSlashes = (value: string) => value.replace(/\/+$/, "");

/**
 * Deduplicated trusted origins: the configured auth URL (production/preview
 * origin, e.g. https://vital-dropp.vercel.app via BETTER_AUTH_URL), an optional
 * app URL, and the local dev server. Every entry is trimmed, stripped of
 * trailing slashes and empties are dropped, so `https://app.vercel.app/` and
 * `https://app.vercel.app` never coexist.
 */
const trustedOrigins = Array.from(
  new Set(
    [baseURL, process.env.NEXT_PUBLIC_APP_URL, "http://localhost:3000"]
      .filter(
        (origin): origin is string =>
          typeof origin === "string" && origin.trim().length > 0
      )
      .map((origin) => stripTrailingSlashes(origin.trim()))
      .filter((origin) => origin.length > 0)
  )
);

/**
 * Builds a Better Auth instance bound to a specific, live `MongoClient`.
 *
 * On Vercel the cached topology can be closed between invocations, so the
 * adapter must never outlive its client: `getAuth()` re-runs this factory
 * whenever `ensureMongoConnected()` reports a recreated client, which keeps
 * the `mongodbAdapter` (and its index setup) pointing at an open topology.
 */
export function createAuthInstance(client: MongoClient, db: Db) {
  return betterAuth({
    baseURL,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins,

    // Email + password only (no verification, no reset, no social login).
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      autoSignIn: true,
    },

    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60, // 5 minutes
        strategy: "jwt",
      },
    },

    // Single source of truth: Better Auth writes to the same DB/collection
    // that the Express API reads (`DB_NAME`, collection `user`).
    database: mongodbAdapter(db, { client }),

    plugins: [jwt()],

    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "donor",
          input: false, // never trust the client for roles
        },
        status: {
          type: "string",
          required: false,
          defaultValue: "active",
          input: false, // never trust the client for status
        },
        bloodGroup: { type: "string", required: true, input: true },
        district: { type: "string", required: true, input: true },
        upazila: { type: "string", required: true, input: true },
        avatar: { type: "string", required: false, defaultValue: "", input: true },
        lastDonationDate: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        isAvailable: {
          type: "boolean",
          required: false,
          defaultValue: true,
          input: false, // server-managed availability flag
        },
      },
    },

    databaseHooks: {
      user: {
        create: {
          // Server-side hardening: normalize email and force safe defaults
          // no matter what payload the client sent.
          before: async (user) => {
            const email =
              typeof user.email === "string"
                ? user.email.trim().toLowerCase()
                : user.email;

            return {
              data: {
                ...user,
                email,
                role: "donor",
                status: "active",
                isAvailable: true,
              },
            };
          },
        },
      },
    },
  });
}

type GlobalWithAuth = typeof globalThis & {
  __vitaldropAuthInstance?: ReturnType<typeof createAuthInstance>;
  __vitaldropAuthClient?: MongoClient;
};

const globalWithAuth = globalThis as GlobalWithAuth;

/**
 * Returns the Better Auth instance bound to the current healthy MongoClient.
 *
 * Call this on every request (never cache the result in module scope):
 * `ensureMongoConnected()` pings the cached topology first and, if it was
 * closed (`MongoTopologyClosedError`), returns a fresh client with
 * `recreated: true` — in that case the cached instance is rebuilt so Better
 * Auth never holds a stale/closed `MongoClient`.
 */
export async function getAuth(): Promise<
  ReturnType<typeof createAuthInstance>
> {
  const { client, db, recreated } = await ensureMongoConnected();

  let instance = globalWithAuth.__vitaldropAuthInstance;
  if (recreated || !instance || globalWithAuth.__vitaldropAuthClient !== client) {
    instance = createAuthInstance(client, db);
    globalWithAuth.__vitaldropAuthInstance = instance;
    globalWithAuth.__vitaldropAuthClient = client;
  }
  return instance;
}

/**
 * Type-only compatibility export: `auth-client.ts` infers the session.user
 * fields via `inferAdditionalFields<typeof auth>()`, so this module must keep
 * exporting a value named `auth` whose type is the full Better Auth instance.
 * It is intentionally never constructed from a real connection — runtime code
 * always goes through `await getAuth()`.
 */
export declare const auth: ReturnType<typeof createAuthInstance>;

export type Auth = typeof auth;
