import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

/**
 * Better Auth catch-all handler.
 *
 * `getAuth()` runs on EVERY request so the instance is always bound to a live
 * MongoClient: Vercel lambdas freeze between invocations and the cached
 * topology can be closed (`MongoTopologyClosedError`), which previously made
 * every follow-up request fail with 500.
 */
export async function GET(request: Request) {
  const activeAuth = await getAuth();
  return toNextJsHandler(activeAuth).GET(request);
}

export async function POST(request: Request) {
  const activeAuth = await getAuth();
  return toNextJsHandler(activeAuth).POST(request);
}
