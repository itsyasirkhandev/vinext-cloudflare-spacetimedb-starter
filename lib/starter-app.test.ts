import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({
  session: false,
  loading: false,
  navigator: undefined as string | undefined,
}));
vi.mock("@/components/guestbook", () => ({ Guestbook: () => "guestbook visible" }));
vi.mock("@/lib/config", () => ({ isAuthConfigured: true }));
vi.mock("@/components/app-providers", () => ({
  AppProviders: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("react-oidc-context", () => ({
  useAuth: () => ({
    isLoading: mocks.loading,
    activeNavigator: mocks.navigator,
    error: new Error("Cancelled"),
    isAuthenticated: mocks.session,
    user: mocks.session ? { profile: { name: "Alice" }, id_token: "token" } : null,
  }),
}));

import { StarterApp } from "@/components/starter-app";

describe("authentication errors", () => {
  it("offers a way to retry after a sign-in error", () => {
    const html = renderToStaticMarkup(createElement(StarterApp));
    expect(html).toContain("Cancelled");
    expect(html).toContain("Try again");
  });
  it("keeps a signed-in session visible after a renewal error", () => {
    mocks.session = true;
    try {
      const html = renderToStaticMarkup(createElement(StarterApp));
      expect(html).toContain("guestbook visible");
      expect(html).toContain("Session renewal failed");
      expect(html).not.toContain("Sign-in failed");
    } finally {
      mocks.session = false;
    }
  });
  it("keeps the guestbook mounted while a signed-in silent renewal is pending", () => {
    mocks.session = true;
    mocks.loading = true;
    mocks.navigator = "signinSilent";
    try {
      const html = renderToStaticMarkup(createElement(StarterApp));
      expect(html).toContain("guestbook visible");
      expect(html).not.toContain("Loading session");
      expect(html).toContain("Sign out is available after session renewal finishes.");
      expect(html).toMatch(/<button[^>]*disabled[^>]*>/);
    } finally {
      mocks.session = false;
      mocks.loading = false;
      mocks.navigator = undefined;
    }
  });
  it("keeps sign out disabled until the silent navigator closes even after loading clears", () => {
    mocks.session = true;
    mocks.loading = false;
    mocks.navigator = "signinSilent";
    try {
      const html = renderToStaticMarkup(createElement(StarterApp));
      expect(html).toContain("Sign out is available after session renewal finishes.");
      expect(html).toMatch(/<button[^>]*disabled[^>]*>/);
    } finally {
      mocks.session = false;
      mocks.navigator = undefined;
    }
  });
  it("still shows loading for initial sign-in and sign-out", () => {
    mocks.loading = true;
    try {
      expect(renderToStaticMarkup(createElement(StarterApp))).toContain("Loading session");
      mocks.session = true;
      mocks.navigator = "signoutRedirect";
      expect(renderToStaticMarkup(createElement(StarterApp))).toContain("Loading session");
    } finally {
      mocks.session = false;
      mocks.loading = false;
      mocks.navigator = undefined;
    }
  });
});
