import { Data, Effect } from "effect";
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";
import { publicConfig } from "@/lib/config";

class MissingToken extends Data.TaggedError("MissingToken")<{}> {}
class AuthNotConfigured extends Data.TaggedError("AuthNotConfigured")<{}> {}
class InvalidToken extends Data.TaggedError("InvalidToken")<{ readonly cause: unknown }> {}

const FIREBASE_JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

// Cached per Worker isolate; jose refreshes keys when it sees an unknown `kid`.
const jwks = createRemoteJWKSet(new URL(FIREBASE_JWKS_URL));

function firebaseIssuer(projectId: string): string {
  return `https://securetoken.google.com/${projectId}`;
}

function readBearerToken(request: Request): string {
  const header = request.headers.get("authorization") ?? "";
  return header.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : "";
}

/**
 * Verifies a Firebase Auth ID token from `Authorization: Bearer <token>`:
 * signature (via Google's JWKS), expiry, issuer, and audience (this app's Firebase project ID).
 */
export const verifyRequest = (request: Request) =>
  Effect.gen(function* () {
    const projectId = publicConfig.firebaseProjectId;
    if (!projectId) return yield* new AuthNotConfigured();

    const token = readBearerToken(request);
    if (!token) return yield* new MissingToken();

    const { payload } = yield* Effect.tryPromise({
      try: async () => {
        const result = await jwtVerify(token, jwks, {
          issuer: firebaseIssuer(projectId),
          audience: projectId,
          algorithms: ["RS256"],
          requiredClaims: ["exp", "sub"],
        });
        if (typeof result.payload.sub !== "string" || !result.payload.sub.trim()) {
          throw new Error("Missing token subject");
        }
        return result;
      },
      catch: (cause) => new InvalidToken({ cause }),
    });
    return payload satisfies JWTPayload;
  });
