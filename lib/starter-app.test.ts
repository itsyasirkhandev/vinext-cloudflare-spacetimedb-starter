import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({ session: false }));
vi.mock("@/components/guestbook", () => ({ Guestbook: () => "guestbook visible" }));
vi.mock("@/lib/config", () => ({ isAuthConfigured: true }));
vi.mock("@/components/app-providers", () => ({
  AppProviders: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("react-oidc-context", () => ({
  useAuth: () => ({
    isLoading: false,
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
});
