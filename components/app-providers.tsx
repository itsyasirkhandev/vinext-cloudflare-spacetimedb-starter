"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  onIdTokenChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { SpacetimeDBProvider } from "spacetimedb/react";
import { createGoogleProvider, getFirebaseAuth } from "@/lib/auth/firebase";
import { tokenForReconnect } from "@/lib/auth/refresh-token";
import { publicConfig } from "@/lib/config";
import { DbConnection, type ErrorContext } from "@/lib/module_bindings";

export interface FirebaseAuthState {
  readonly user: User | null;
  readonly idToken: string | null;
  readonly isLoading: boolean;
  readonly isSigningIn: boolean;
  readonly isSigningOut: boolean;
  readonly error: Error | null;
  readonly signInWithGoogle: () => Promise<void>;
  readonly signOut: () => Promise<void>;
  readonly clearError: () => void;
}

const FirebaseAuthContext = createContext<FirebaseAuthState | null>(null);

export function useFirebaseAuth(): FirebaseAuthState {
  const ctx = useContext(FirebaseAuthContext);
  if (!ctx) throw new Error("useFirebaseAuth must be used within AppProviders");
  return ctx;
}

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error(String(cause));
}

function FirebaseAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    let version = 0;
    const auth = getFirebaseAuth();

    const unsubscribe = onIdTokenChanged(auth, (nextUser) => {
      const currentVersion = ++version;
      if (!nextUser) {
        setUser(null);
        setIdToken(null);
        setIsLoading(false);
        return;
      }

      void nextUser
        .getIdToken()
        .then((token) => {
          if (cancelled || currentVersion !== version) return;
          setUser(nextUser);
          setIdToken(token);
          setError(null);
          setIsLoading(false);
        })
        .catch((cause: unknown) => {
          if (cancelled || currentVersion !== version) return;
          setUser(nextUser);
          setIdToken(null);
          setError(toError(cause));
          setIsLoading(false);
        });
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(getFirebaseAuth(), createGoogleProvider());
    } catch (cause) {
      setError(toError(cause));
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    setIsSigningOut(true);
    try {
      await firebaseSignOut(getFirebaseAuth());
    } catch (cause) {
      setError(toError(cause));
    } finally {
      setIsSigningOut(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = useMemo<FirebaseAuthState>(
    () => ({
      user,
      idToken,
      isLoading,
      isSigningIn,
      isSigningOut,
      error,
      signInWithGoogle,
      signOut,
      clearError,
    }),
    [
      user,
      idToken,
      isLoading,
      isSigningIn,
      isSigningOut,
      error,
      signInWithGoogle,
      signOut,
      clearError,
    ],
  );

  return <FirebaseAuthContext value={value}>{children}</FirebaseAuthContext>;
}

/** Opens the SpacetimeDB connection only after Firebase Auth returns an ID token. */
function SpacetimeConnection({ children }: { children: ReactNode }) {
  const { user, idToken } = useFirebaseAuth();
  const subject = user?.uid;
  const userRef = useRef(user);
  const connectionRef = useRef<{ subject: string; connection: DbConnection } | null>(null);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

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
                userRef.current,
                connectionRef.current?.subject === subject
                  ? connectionRef.current.connection.token
                  : undefined,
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

/** Keep the fallback on the server and during hydration; Firebase Auth reads browser storage. */
export function AppProviders({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const mounted = useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);

  if (!mounted) return <>{fallback}</>;
  return (
    <FirebaseAuthProvider>
      <SpacetimeConnection>{children}</SpacetimeConnection>
    </FirebaseAuthProvider>
  );
}
