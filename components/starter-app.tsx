"use client";

import type { User } from "firebase/auth";
import { AlertCircle, LogIn, LogOut } from "lucide-react";
import { AppProviders, useFirebaseAuth } from "@/components/app-providers";
import { Guestbook } from "@/components/guestbook";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isAuthConfigured } from "@/lib/config";

function StatusCard({
  title,
  role,
  children,
}: {
  title: string;
  role?: "status" | "alert";
  children: React.ReactNode;
}) {
  return (
    <Card role={role}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{children}</CardDescription>
      </CardHeader>
    </Card>
  );
}

function SetupRequired() {
  return (
    <StatusCard title="Configure Firebase Auth to run the demo">
      Add{" "}
      <code className="font-mono text-xs break-all text-foreground">
        NEXT_PUBLIC_FIREBASE_API_KEY
      </code>
      ,{" "}
      <code className="font-mono text-xs break-all text-foreground">
        NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
      </code>
      , and{" "}
      <code className="font-mono text-xs break-all text-foreground">
        NEXT_PUBLIC_FIREBASE_PROJECT_ID
      </code>{" "}
      to <code className="font-mono text-xs break-all text-foreground">.env.local</code>, then set{" "}
      <code className="font-mono text-xs break-all text-foreground">FIREBASE_PROJECT_ID</code> in{" "}
      <code className="font-mono text-xs break-all text-foreground">
        spacetimedb/src/auth-config.ts
      </code>
      . The repository README covers the Google provider setup.
    </StatusCard>
  );
}

function SignInCard({ onSignIn, signingIn }: { onSignIn: () => void; signingIn: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in to post to the guestbook</CardTitle>
        <CardDescription>
          Messages, display names, and uploaded files in this guestbook are public. Sign in with
          Google via Firebase Auth to publish a message.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button type="button" onClick={onSignIn} disabled={signingIn}>
          <LogIn aria-hidden="true" />
          {signingIn ? "Signing in..." : "Continue with Google"}
        </Button>
      </CardContent>
    </Card>
  );
}

function SignedInSession({
  user,
  idToken,
  onSignOut,
}: {
  user: User;
  idToken: string;
  onSignOut: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 shadow-[0_1px_2px_rgb(20_20_19/0.05)] dark:shadow-none">
        <p className="min-w-0 text-sm text-muted-foreground">
          Signed in as{" "}
          <span className="font-medium break-words text-foreground">
            {user.displayName ?? user.email ?? "Signed-in user"}
          </span>
        </p>
        <Button type="button" variant="outline" size="sm" onClick={onSignOut}>
          <LogOut aria-hidden="true" />
          Sign out
        </Button>
      </div>
      <Guestbook idToken={idToken} />
    </div>
  );
}

function SignInFailedCard({
  message,
  signingIn,
  onRetry,
}: {
  message: string;
  signingIn: boolean;
  onRetry: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-destructive">
          <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
          Sign-in failed
        </CardTitle>
        <CardDescription role="alert">{message}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button type="button" disabled={signingIn} onClick={onRetry}>
          {signingIn ? "Signing in..." : "Try again"}
        </Button>
      </CardContent>
    </Card>
  );
}

function SignInIncompleteCard({
  message,
  signingIn,
  onRetry,
  onSignOut,
}: {
  message: string;
  signingIn: boolean;
  onRetry: () => void;
  onSignOut: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign-in incomplete</CardTitle>
        <CardDescription role="alert">{message}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Button type="button" disabled={signingIn} onClick={onRetry}>
          {signingIn ? "Signing in..." : "Try again"}
        </Button>
        <Button type="button" variant="outline" onClick={onSignOut}>
          Sign out
        </Button>
      </CardContent>
    </Card>
  );
}

function AuthenticatedSessionView({ auth }: { auth: ReturnType<typeof useFirebaseAuth> }) {
  if (!auth.user || !auth.idToken) {
    return (
      <SignInIncompleteCard
        message={
          auth.error?.message ?? "Firebase did not return an ID token. Sign in again to connect."
        }
        signingIn={auth.isSigningIn}
        onRetry={() => void auth.signInWithGoogle()}
        onSignOut={() => void auth.signOut()}
      />
    );
  }
  return (
    <>
      {auth.error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            Session error: {auth.error.message}. If reconnecting fails, sign out and sign in again.
          </span>
        </p>
      ) : null}
      <SignedInSession
        user={auth.user}
        idToken={auth.idToken}
        onSignOut={() => void auth.signOut()}
      />
    </>
  );
}

function SessionGate() {
  const auth = useFirebaseAuth();

  if (auth.isLoading) {
    return (
      <StatusCard title="Loading session..." role="status">
        Checking Firebase Auth.
      </StatusCard>
    );
  }
  if (auth.isSigningOut) {
    return (
      <StatusCard title="Signing out..." role="status">
        Closing your Firebase session.
      </StatusCard>
    );
  }
  if (auth.error && !auth.user) {
    return (
      <SignInFailedCard
        message={auth.error.message}
        signingIn={auth.isSigningIn}
        onRetry={() => void auth.signInWithGoogle()}
      />
    );
  }
  if (!auth.user) {
    return (
      <SignInCard onSignIn={() => void auth.signInWithGoogle()} signingIn={auth.isSigningIn} />
    );
  }
  return <AuthenticatedSessionView auth={auth} />;
}

export function StarterApp() {
  if (!isAuthConfigured) return <SetupRequired />;
  return (
    <AppProviders
      fallback={
        <StatusCard title="Starting app..." role="status">
          Initializing authentication and realtime providers.
        </StatusCard>
      }
    >
      <SessionGate />
    </AppProviders>
  );
}
