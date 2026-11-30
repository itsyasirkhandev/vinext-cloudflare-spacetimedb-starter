import type { User } from "oidc-client-ts";

/** The SDK only accepts a refreshed token for the same identity. */
export async function tokenForReconnect(
  expectedSubject: string,
  user: User | null | undefined,
  signinSilent: () => Promise<User | null | undefined>,
): Promise<string> {
  const validForAnotherMinute =
    user?.expires_at !== undefined && user.expires_at > Math.floor(Date.now() / 1000) + 60;
  const current = validForAnotherMinute ? user : await signinSilent();
  if (!current?.id_token || current.expired || current.profile.sub !== expectedSubject) {
    throw new Error("Could not refresh the SpacetimeDB session for the same user");
  }
  return current.id_token;
}
