import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { db, mongoClient } from "./mongo";

const baseURL = process.env.BETTER_AUTH_URL;

const stripTrailingSlashes = (value: string) => value.replace(/\/+$/, "");

/**
 * Deduplicated trusted origins: the configured auth URL (production/preview
 * origin), an optional app URL, and the local dev server. Every entry is
 * trimmed, stripped of trailing slashes and empties are dropped, so
 * `https://app.vercel.app/` and `https://app.vercel.app` never coexist.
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

export const auth = betterAuth({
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
  database: mongodbAdapter(db, { client: mongoClient }),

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

export type Auth = typeof auth;
