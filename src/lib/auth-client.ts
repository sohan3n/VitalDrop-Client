import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import type { auth } from "./auth";

/**
 * Browser-side Better Auth client.
 * `inferAdditionalFields<typeof auth>()` surfaces the custom VitalDrop fields
 * (role, status, bloodGroup, district, upazila, avatar, ...) on session.user.
 */
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
