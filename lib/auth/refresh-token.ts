import { decodeJwt } from "jose";

export interface AuthTokenUser {
  readonly uid: string;
  getIdToken(forceRefresh?: boolean): Promise<string>;
}

// Decode only for freshness, never for authorization; the server verifies signatures.
function freshJwt(token: string | null | undefined, expectedSubject: string): boolean {
  if (!token) return false;
  try {
    const { exp, sub } = decodeJwt(token);
    return (
      sub === expectedSubject && typeof exp === "number" && exp > Math.floor(Date.now() / 1000) + 60
    );
  } catch {
    return false;
  }
}

/** The SDK only accepts a fresh ID token for the same identity. */
export async function tokenForReconnect(
  expectedSubject: string,
  user: AuthTokenUser | null | undefined,
  connectionToken: string | undefined,
): Promise<string> {
  if (!user || user.uid !== expectedSubject) {
    throw new Error("Could not refresh the SpacetimeDB session for the same user");
  }
  // Reuse only a newer same-user token, never the one the SDK is replacing.
  if (connectionToken) {
    const cached = await user.getIdToken(false);
    if (cached !== connectionToken && freshJwt(cached, expectedSubject)) {
      return cached;
    }
  }
  const renewed = await user.getIdToken(true);
  if (!freshJwt(renewed, expectedSubject)) {
    throw new Error("Could not refresh the SpacetimeDB session for the same user");
  }
  return renewed;
}
