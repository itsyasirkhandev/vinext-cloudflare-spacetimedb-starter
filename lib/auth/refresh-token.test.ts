import type { User } from "oidc-client-ts";
import { describe, expect, it, vi } from "vite-plus/test";
import { tokenForReconnect } from "./refresh-token";

const user = (sub: string, token: string, expiresAt: number) =>
  ({ profile: { sub }, id_token: token, expires_at: expiresAt, expired: false }) as User;

describe("SpacetimeDB reconnect token", () => {
  it("uses the latest valid token for the same user", async () => {
    const signin = vi.fn();
    const current = user("alice", "new-token", Date.now() / 1000 + 300);
    expect(await tokenForReconnect("alice", current, signin)).toBe("new-token");
    expect(signin).not.toHaveBeenCalled();
  });
  it("renews an expiring token", async () => {
    const signin = vi.fn().mockResolvedValue(user("alice", "renewed", Date.now() / 1000 + 300));
    expect(await tokenForReconnect("alice", user("alice", "old", 0), signin)).toBe("renewed");
    expect(signin).toHaveBeenCalledOnce();
  });
  it("refuses a different identity or missing token", async () => {
    const other = user("bob", "other", Date.now() / 1000 + 300);
    await expect(tokenForReconnect("alice", other, vi.fn())).rejects.toThrow("same user");
    await expect(tokenForReconnect("alice", null, vi.fn().mockResolvedValue(null))).rejects.toThrow(
      "same user",
    );
  });
});
