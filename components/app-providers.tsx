"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from "react";
import type { User } from "oidc-client-ts";
import { AuthProvider, useAuth } from "react-oidc-context";
import { SpacetimeDBProvider } from "spacetimedb/react";
import { tokenForReconnect } from "@/lib/auth/refresh-token";
import { publicConfig } from "@/lib/config";
import { DbConnection, type ErrorContext } from "@/lib/module_bindings";

export function onSigninCallback(user: User | void) {
  // Redirect callbacks return a user; silent iframe callbacks do not.
  if (user) window.location.replace("/");
}

/** Opens the SpacetimeDB connection only after SpacetimeAuth returns an ID token. */
function SpacetimeConnection({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const idToken = auth.isAuthenticated ? auth.user?.id_token : undefined;
  const subject = auth.isAuthenticated ? auth.user?.profile.sub : undefined;
  const authRef = useRef(auth);
  const connectionRef = useRef<{ subject: string; connection: DbConnection } | null>(null);
  useEffect(() => {
    authRef.current = auth;
  }, [auth]);

  const connectionBuilder = useMemo(
    () =>
      idToken && subject
        ? DbConnection.builder()
            .withUri(publicConfig.spacetimedbUri)
            .withDatabaseName(publicConfig.spacetimedbDatabase)
            .withToken(idToken)
            .withTokenProvider(() =>
              tokenForReconnect(
                subject,
                authRef.current.user,
                connectionRef.current?.subject === subject
                  ? connectionRef.current.connection.token
                  : undefined,
                () => authRef.current.signinSilent(),
              ),
            )
            .onConnect((connection) => {
              connectionRef.current = { subject, connection };
            })
            .onAutomaticReconnect((connection) => {
              connectionRef.current = { subject, connection };
            })
            .onConnectError((_ctx: ErrorContext, error: Error) => {
              console.error("SpacetimeDB connection failed", error);
            })
        : null,
    [idToken, subject],
  );

  if (!connectionBuilder) return <>{children}</>;
  return (
    <SpacetimeDBProvider key={subject} connectionBuilder={connectionBuilder}>
      {children}
    </SpacetimeDBProvider>
  );
}

const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/** Keep the fallback on the server and during hydration; OIDC reads browser storage. */
export function AppProviders({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const mounted = useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);

  const oidc = useMemo(
    () =>
      mounted
        ? {
            authority: publicConfig.spacetimeAuthAuthority,
            client_id: publicConfig.spacetimeAuthClientId,
            redirect_uri: `${window.location.origin}/callback`,
            post_logout_redirect_uri: window.location.origin,
            scope: "openid profile email",
            response_type: "code",
            automaticSilentRenew: true,
          }
        : null,
    [mounted],
  );

  if (!oidc) return <>{fallback}</>;
  return (
    <AuthProvider {...oidc} onSigninCallback={onSigninCallback}>
      <SpacetimeConnection>{children}</SpacetimeConnection>
    </AuthProvider>
  );
}
