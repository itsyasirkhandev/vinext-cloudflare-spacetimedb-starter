import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";
import { AppProviders } from "@/components/app-providers";

describe("AppProviders", () => {
  it("renders the fallback during server rendering without touching browser Firebase Auth", () => {
    const html = renderToStaticMarkup(
      createElement(AppProviders, {
        fallback: createElement("p", null, "Loading fallback"),
        children: createElement("p", null, "Client content"),
      }),
    );
    expect(html).toContain("Loading fallback");
    expect(html).not.toContain("Client content");
  });
});
