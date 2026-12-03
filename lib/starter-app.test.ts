import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({
  session: false,
  loading: false,
  signingOut: false,
  error: new Error("Cancelled") as Error | null,
  idToken: "token" as string | null,
}));
vi.mock("@/components/guestbook", () => ({ Guestbook: () => "guestbook visible" }));
vi.mock("@/lib/config", () => ({ isAuthConfigured: true }));
vi.mock("@/components/app-providers", () => ({
  AppProviders: ({ children }: { children: React.ReactNode }) => children,
  useFirebaseAuth: () => ({
    isLoading: mocks.loading,
    isSigningIn: false,
    isSigningOut: mocks.signingOut,
    error: mocks.error,
    user: mocks.session ? { uid: "alice", displayName: "Alice", email: "alice@example.com" } : null,
    idToken: mocks.session ? mocks.idToken : null,
    signInWithGoogle: vi.fn(),
    signOut: vi.fn(),
    clearError: vi.fn(),
  }),
}));

import { StarterApp } from "@/components/starter-app";

describe("authentication states", () => {
  it("offers a way to retry after a sign-in error", () => {
    const html = renderToStaticMarkup(createElement(StarterApp));
    expect(html).toContain("Cancelled");
    expect(html).toContain("Try again");
  });

  it("keeps a signed-in session visible after a background auth error", () => {
    mocks.session = true;
    try {
      const html = renderToStaticMarkup(createElement(StarterApp));
      expect(html).toContain("guestbook visible");
      expect(html).toContain("Session error");
      expect(html).not.toContain("Sign-in failed");
    } finally {
      mocks.session = false;
    }
  });

  it("shows loading during initial session check and sign-out", () => {
    mocks.loading = true;
    try {
      expect(renderToStaticMarkup(createElement(StarterApp))).toContain("Loading session");
      mocks.loading = false;
      mocks.session = true;
      mocks.signingOut = true;
      expect(renderToStaticMarkup(createElement(StarterApp))).toContain("Signing out");
    } finally {
      mocks.session = false;
      mocks.loading = false;
      mocks.signingOut = false;
    }
  });

  it("renders the sign-in button when signed out with no error", () => {
    mocks.error = null;
    try {
      const html = renderToStaticMarkup(createElement(StarterApp));
      expect(html).toContain("Continue with Google");
    } finally {
      mocks.error = new Error("Cancelled");
    }
  });
});
