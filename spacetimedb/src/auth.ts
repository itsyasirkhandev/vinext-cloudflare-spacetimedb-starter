import { SenderError } from "spacetimedb/server";
import { FIREBASE_PROJECT_ID } from "./auth-config";

type JsonClaims = Readonly<Record<string, unknown>>;

/** Subset of the JWT claims SpacetimeDB exposes on `ctx.senderAuth.jwt`. */
export interface VerifiedJwt {
  readonly issuer: string;
  readonly subject: string;
  readonly audience: readonly string[];
  readonly fullPayload: JsonClaims;
}

export interface Profile {
  readonly name: string;
  readonly avatarUrl: string | undefined;
}

function firebaseIssuer(projectId: string): string {
  return `https://securetoken.google.com/${projectId}`;
}

/**
 * Throws unless the caller presented a Firebase Auth ID token issued for this
 * app's Firebase project. SpacetimeDB has already verified the signature and expiry.
 */
export function requireFirebaseAuth(
  jwt: VerifiedJwt | null | undefined,
  projectId: string = FIREBASE_PROJECT_ID,
): VerifiedJwt {
  if (jwt == null) {
    throw new SenderError("Unauthorized: sign in with Firebase Auth to connect");
  }
  const expectedProjectId = projectId.trim();
  if (expectedProjectId.length === 0) {
    throw new SenderError(
      "Server misconfigured: set FIREBASE_PROJECT_ID in spacetimedb/src/auth-config.ts",
    );
  }
  if (jwt.issuer !== firebaseIssuer(expectedProjectId)) {
    throw new SenderError("Unauthorized: unexpected token issuer");
  }
  if (!jwt.audience.includes(expectedProjectId)) {
    throw new SenderError("Unauthorized: token was issued for a different project");
  }
  return jwt;
}

function stringClaim(claims: JsonClaims, key: string): string | undefined {
  const value = claims[key];
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

/** Public profile derived from Firebase ID token claims. Email is never stored publicly. */
export function profileFromClaims(jwt: VerifiedJwt): Profile {
  const claims = jwt.fullPayload;
  const name =
    stringClaim(claims, "name") ??
    stringClaim(claims, "preferred_username") ??
    stringClaim(claims, "given_name") ??
    `user-${jwt.subject.slice(-6)}`;
  const picture = stringClaim(claims, "picture");
  return {
    name: name.slice(0, 64),
    avatarUrl: picture?.startsWith("https://") ? picture : undefined,
  };
}
