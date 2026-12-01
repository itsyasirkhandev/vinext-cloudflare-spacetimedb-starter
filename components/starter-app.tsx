"use client";

import type { User } from "firebase/auth";
import { LogIn, LogOut } from "lucide-react";
import { AppProviders, useFirebaseAuth } from "@/components/app-providers";
import { Guestbook } from "@/components/guestbook";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isAuthConfigured } from "@/lib/config";

function StatusCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="border-border bg-card shadow-xs">
      <CardHeader>
        <CardTitle className="font-heading text-lg">{title}</CardTitle>
        <CardDescription className="text-muted-foreground">{children}</CardDescription>
      </CardHeader>
    </Card>
  );
}

function SetupRequired() {
  return (
    <StatusCard title="Finish setup to enable sign-in">
      Set <code>NEXT_PUBLIC_FIREBASE_API_KEY</code>, <code>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</code>,
      and <code>NEXT_PUBLIC_FIREBASE_PROJECT_ID</code> in <code>.env.local</code>, then set{" "}
      <code>FIREBASE_PROJECT_ID</code> in <code>spacetimedb/src/auth-config.ts</code>. See the
      README for the Firebase Auth and Google provider steps.
    </StatusCard>
  );
}

function SignInCard({ onSignIn }: { onSignIn: () => void }) {
  return (
    <Card className="border-border bg-card shadow-xs">
      <CardHeader>
        <CardTitle className="font-heading text-lg">
          Sign in to post to the guestbook
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          Anyone can read messages and attachments in this demo. Sign in with Google via Firebase
          Auth to write a message or attach a file.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button type="button" onClick={onSignIn} className="min-h-11 px-5">
          <LogIn aria-hidden="true" />
          Continue with Google
        </Button>
      </CardContent>
    </Card>
  );
}

function SignedInSession({
  user,
  idToken,
  onSignOut,
  signingOut,
}: {
  user: User;
  idToken: string;
  onSignOut: () => void;
  signingOut: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3">
        <p className="text-sm text-muted-foreground">
          Signed in as{" "}
          <span className="font-medium text-foreground">
            {user.displayName ?? user.email ?? "Signed-in user"}
          </span>
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onSignOut}
          disabled={signingOut}
          className="min-h-11 px-4"
        >
          <LogOut aria-hidden="true" />
          Sign out
        </Button>
      </div>
      <Guestbook idToken={idToken} />
    </div>
  );
}

function SessionGate() {
  const auth = useFirebaseAuth();

  if (auth.isLoading || auth.isSigningOut) {
    return <StatusCard title="Loading session…">Checking Firebase Auth.</StatusCard>;
  }
  if (auth.error && !auth.user) {
    return (
      <Card className="border-border bg-card shadow-xs">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Sign-in failed</CardTitle>
          <CardDescription className="text-destructive">{auth.error.message}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" onClick={auth.clearError} className="min-h-11 px-5">
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }
  if (!auth.user) {
    return <SignInCard onSignIn={() => void auth.signInWithGoogle()} />;
  }

  if (!auth.idToken) {
    return (
      <StatusCard title="Sign-in incomplete">
        No ID token was returned. Please sign in again.
      </StatusCard>
    );
  }
  return (
    <>
      {auth.error ? (
        <p role="alert" className="text-sm text-destructive">
          Session error: {auth.error.message}. If reconnecting fails, sign out and sign in again.
        </p>
      ) : null}
      <SignedInSession
        user={auth.user}
        idToken={auth.idToken}
        onSignOut={() => void auth.signOut()}
        signingOut={auth.isSigningOut}
      />
    </>
  );
}

export function StarterApp() {
  if (!isAuthConfigured) return <SetupRequired />;
  return (
    <AppProviders fallback={<StatusCard title="Loading…">Starting the app.</StatusCard>}>
      <SessionGate />
    </AppProviders>
  );
}
