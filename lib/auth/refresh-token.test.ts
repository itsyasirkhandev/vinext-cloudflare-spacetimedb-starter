import { describe, expect, it, vi } from "vite-plus/test";
import { tokenForReconnect, type AuthTokenUser } from "./refresh-token";

const token = (sub: string, exp: number) =>
  `${btoa(JSON.stringify({ alg: "none" }))}.${btoa(JSON.stringify({ sub, exp }))}.signature`;
const future = () => Math.floor(Date.now() / 1000) + 300;

function makeUser(uid: string, cachedToken: string, refreshedToken = cachedToken) {
  const getIdToken = vi.fn((forceRefresh?: boolean) =>
    Promise.resolve(forceRefresh ? refreshedToken : cachedToken),
  );
  const user: AuthTokenUser = { uid, getIdToken };
  return { user, getIdToken };
}

describe("SpacetimeDB reconnect token", () => {
  it("reuses a newer fresh token for the same user without forcing a refresh", async () => {
    const fresh = token("alice", future());
    const { user, getIdToken } = makeUser("alice", fresh);
    expect(await tokenForReconnect("alice", user, "previous-token")).toBe(fresh);
    expect(getIdToken).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("forces a refresh when the cached token matches the one being replaced", async () => {
    const current = token("alice", future());
    const renewed = token("alice", future() + 300);
    const { user, getIdToken } = makeUser("alice", current, renewed);
    expect(await tokenForReconnect("alice", user, current)).toBe(renewed);
    expect(getIdToken).toHaveBeenNthCalledWith(1, false);
    expect(getIdToken).toHaveBeenNthCalledWith(2, true);
  });

  it("forces a refresh when the connection token is unknown or the cached token is stale", async () => {
    const renewed = token("alice", future());
    const withoutConn = makeUser("alice", renewed, renewed);
    expect(await tokenForReconnect("alice", withoutConn.user, undefined)).toBe(renewed);
    expect(withoutConn.getIdToken).toHaveBeenCalledExactlyOnceWith(true);

    const withStale = makeUser("alice", token("alice", 1), renewed);
    expect(await tokenForReconnect("alice", withStale.user, "old")).toBe(renewed);
    expect(withStale.getIdToken).toHaveBeenNthCalledWith(2, true);
  });

  it("rejects a refresh that returns an expired, malformed, or mismatched ID token", async () => {
    await expect(
      tokenForReconnect("alice", makeUser("alice", token("alice", 1)).user, undefined),
    ).rejects.toThrow("same user");
    await expect(
      tokenForReconnect("alice", makeUser("alice", "bad").user, undefined),
    ).rejects.toThrow("same user");
    await expect(
      tokenForReconnect("alice", makeUser("alice", token("bob", future())).user, undefined),
    ).rejects.toThrow("same user");
  });

  it("refuses a different user or missing user", async () => {
    await expect(
      tokenForReconnect("alice", makeUser("bob", token("bob", future())).user, undefined),
    ).rejects.toThrow("same user");
    await expect(tokenForReconnect("alice", null, undefined)).rejects.toThrow("same user");
  });
});
