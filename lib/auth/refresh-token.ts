import { decodeJwt } from "jose";
import type { User } from "oidc-client-ts";

// Decode only for freshness, never for authorization; the server verifies signatures.
function freshIdToken(user: User | null | undefined): boolean {
  if (!user?.id_token) return false;
  try {
    const { exp } = decodeJwt(user.id_token);
    return typeof exp === "number" && exp > Math.floor(Date.now() / 1000) + 60;
  } catch {
    return false;
  }
}

/** The SDK only accepts a fresh ID token for the same identity. */
export async function tokenForReconnect(
  expectedSubject: string,
  user: User | null | undefined,
  connectionToken: string | undefined,
  signinSilent: () => Promise<User | null | undefined>,
): Promise<string> {
  // Reuse only a newer same-user token, never the one the SDK is replacing.
  const current =
    connectionToken &&
    user?.id_token !== connectionToken &&
    user?.profile.sub === expectedSubject &&
    freshIdToken(user)
      ? user
      : await signinSilent();
  if (!current?.id_token || !freshIdToken(current) || current.profile.sub !== expectedSubject) {
    throw new Error("Could not refresh the SpacetimeDB session for the same user");
  }
  return current.id_token;
}
