import { Effect } from "effect";
import { exportJWK, generateKeyPair, SignJWT, type JSONWebKeySet, type JWTPayload } from "jose";
import { beforeAll, describe, expect, it, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({ keys: { keys: [] } as JSONWebKeySet }));
vi.mock("jose", async (importOriginal) => {
  const actual = await importOriginal<typeof import("jose")>();
  return {
    ...actual,
    createRemoteJWKSet:
      () =>
      (...args: Parameters<ReturnType<typeof actual.createLocalJWKSet>>) =>
        actual.createLocalJWKSet(mocks.keys)(...args),
  };
});
vi.mock("@/lib/config", () => ({
  publicConfig: {
    firebaseProjectId: "firebase-test-project",
  },
}));

import { verifyRequest } from "./verify-token";

let privateKey: Awaited<ReturnType<typeof generateKeyPair>>["privateKey"];
beforeAll(async () => {
  const keys = await generateKeyPair("RS256");
  privateKey = keys.privateKey;
  mocks.keys = { keys: [{ ...(await exportJWK(keys.publicKey)), kid: "test-key", alg: "RS256" }] };
});

async function check(payload: JWTPayload) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "RS256", kid: "test-key" })
    .sign(privateKey);
  return Effect.runPromise(
    verifyRequest(
      new Request("https://example.test", { headers: { authorization: `Bearer ${token}` } }),
    ).pipe(Effect.match({ onFailure: (error) => error._tag, onSuccess: () => "valid" })),
  );
}

describe("signed Firebase ID token verification", () => {
  const claims = () => ({
    iss: "https://securetoken.google.com/firebase-test-project",
    aud: "firebase-test-project",
    sub: "alice",
    exp: Math.floor(Date.now() / 1000) + 300,
  });
  it("accepts a correctly signed, unexpired Firebase ID token", async () =>
    expect(await check(claims())).toBe("valid"));
  it("rejects missing or expired expiry, missing or blank subject, and wrong issuer or audience", async () => {
    const { exp: _exp, ...noExpiry } = claims();
    const { sub: _sub, ...noSubject } = claims();
    for (const payload of [
      noExpiry,
      { ...claims(), exp: 1 },
      noSubject,
      { ...claims(), sub: " " },
      { ...claims(), iss: "https://other" },
      { ...claims(), aud: "other" },
    ]) {
      expect(await check(payload)).toBe("InvalidToken");
    }
  });
});
