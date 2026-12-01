import type { User } from "oidc-client-ts";
import { describe, expect, it, vi } from "vite-plus/test";
import { tokenForReconnect } from "./refresh-token";

const token = (exp: number) =>
  `${btoa(JSON.stringify({ alg: "none" }))}.${btoa(JSON.stringify({ exp }))}.signature`;
const user = (sub: string, exp: number) =>
  ({ profile: { sub }, id_token: token(exp), expired: false }) as User;
const future = () => Math.floor(Date.now() / 1000) + 300;

describe("SpacetimeDB reconnect token", () => {
  it("reuses a newer fresh token for the same user", async () => {
    const current = user("alice", future());
    const signin = vi.fn();
    expect(await tokenForReconnect("alice", current, "previous-token", signin)).toBe(
      current.id_token,
    );
    expect(signin).not.toHaveBeenCalled();
  });
  it("renews the token the SDK is replacing even if it looks fresh", async () => {
    const current = user("alice", future());
    const renewed = user("alice", future() + 300);
    const signin = vi.fn().mockResolvedValue(renewed);
    expect(await tokenForReconnect("alice", current, current.id_token, signin)).toBe(
      renewed.id_token,
    );
    expect(signin).toHaveBeenCalledOnce();
  });
  it("renews when the connection token is unknown or the current token is stale", async () => {
    const renewed = user("alice", future());
    const signin = vi.fn().mockResolvedValue(renewed);
    await tokenForReconnect("alice", renewed, undefined, signin);
    await tokenForReconnect("alice", user("alice", 1), "old", signin);
    expect(signin).toHaveBeenCalledTimes(2);
  });
  it("rejects a renewal that returns an expired or malformed ID token", async () => {
    const stale = user("alice", 1);
    await expect(
      tokenForReconnect("alice", null, undefined, vi.fn().mockResolvedValue(stale)),
    ).rejects.toThrow("same user");
    const malformed = user("alice", 1);
    malformed.id_token = "bad";
    await expect(
      tokenForReconnect("alice", null, undefined, vi.fn().mockResolvedValue(malformed)),
    ).rejects.toThrow("same user");
  });
  it("refuses a different identity or missing token", async () => {
    await expect(
      tokenForReconnect("alice", null, undefined, vi.fn().mockResolvedValue(user("bob", future()))),
    ).rejects.toThrow("same user");
    await expect(
      tokenForReconnect("alice", null, undefined, vi.fn().mockResolvedValue(null)),
    ).rejects.toThrow("same user");
  });
});
