import { afterEach, expect, it, vi } from "vitest";
import { loadSummaries } from "../src/ui/summaries.js";

afterEach(() => { vi.unstubAllGlobals(); });

it("batches at the host limit, keeps star order and skips omitted issues", async () => {
  const ids = Array.from({ length: 51 }, (_, i) => String(i));
  const request = vi.fn(async (path: string) => {
    const url = new URL(path, "https://paperclip.example");
    expect(url.pathname).toBe("/api/companies/co/issues/summaries");
    const batch = url.searchParams.get("ids")!.split(",");
    expect(batch.length).toBeLessThanOrEqual(50);
    return Response.json(batch.reverse().filter(id => id !== "3").map(id => ({ id })));
  });
  vi.stubGlobal("fetch", request);
  const rows = await loadSummaries("co", ids, new AbortController().signal);
  expect(request).toHaveBeenCalledTimes(2);
  expect(rows.map(row => row.id)).toEqual(ids.filter(id => id !== "3"));
});

it("reports a failed read instead of displaying an empty list", async () => {
  vi.stubGlobal("fetch", async () => new Response(null, { status: 403 }));
  await expect(loadSummaries("co", ["1"], new AbortController().signal)).rejects.toThrow("403");
});
