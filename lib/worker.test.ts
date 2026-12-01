import { describe, expect, it, vi } from "vite-plus/test";
import type { VinextEnv } from "@/alchemy.run.ts";

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
}));
vi.mock("vinext/server/fetch-handler", () => ({
  default: { fetch: mocks.fetch },
}));

import worker from "@/worker/index";

describe("Cloudflare Worker entrypoint", () => {
  it("forwards fetch requests, env, and execution context to vinext", async () => {
    const response = new Response("ok");
    mocks.fetch.mockResolvedValueOnce(response);

    const request = new Request("https://example.test/");
    const env = {} as VinextEnv;
    const ctx = {} as Parameters<typeof worker.fetch>[2];

    expect(await worker.fetch(request, env, ctx)).toBe(response);
    expect(mocks.fetch).toHaveBeenCalledExactlyOnceWith(request, env, ctx);
  });
});
