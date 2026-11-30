import type { User } from "oidc-client-ts";
import { describe, expect, it, vi } from "vite-plus/test";
import { tokenForReconnect } from "./refresh-token";

const token = (exp: number) =>
  `${btoa(JSON.stringify({ alg: "none" }))}.${btoa(JSON.stringify({ exp }))}.signature`;
const user = (sub: string, exp: number, expiresAt = Date.now() / 1000 + 3600) =>
  ({ profile: { sub }, id_token: token(exp), expires_at: expiresAt, expired: false }) as User;
const future = () => Math.floor(Date.now() / 1000) + 300;

describe("SpacetimeDB reconnect token", () => {
  it("uses the latest fresh ID token for the same user", async () => {
    const signin = vi.fn();
    const current = user("alice", future());
    expect(await tokenForReconnect("alice", current, signin)).toBe(current.id_token);
    expect(signin).not.toHaveBeenCalled();
  });
  it("renews an expiring ID token even when the access token is fresh", async () => {
    const renewed = user("alice", future());
    const signin = vi.fn().mockResolvedValue(renewed);
    expect(await tokenForReconnect("alice", user("alice", 1), signin)).toBe(renewed.id_token);
    expect(signin).toHaveBeenCalledOnce();
  });
  it("rejects a renewal that returns an expired or malformed ID token", async () => {
    const stale = user("alice", 1);
    await expect(
      tokenForReconnect("alice", stale, vi.fn().mockResolvedValue(stale)),
    ).rejects.toThrow("same user");
    await expect(
      tokenForReconnect("alice", null, vi.fn().mockResolvedValue({ ...stale, id_token: "bad" })),
    ).rejects.toThrow("same user");
  });
  it("refuses a different identity or missing token", async () => {
    await expect(tokenForReconnect("alice", user("bob", future()), vi.fn())).rejects.toThrow(
      "same user",
    );
    await expect(tokenForReconnect("alice", null, vi.fn().mockResolvedValue(null))).rejects.toThrow(
      "same user",
    );
  });
});
