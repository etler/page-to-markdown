import { afterEach, describe, expect, it, vi } from "vitest";

import { openSummary } from "@/lib/summarize";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("openSummary", () => {
  it.each([
    ["ChatGPT", "https://chatgpt.com/"],
    ["Claude", "https://claude.ai/new"],
    ["Gemini", "https://gemini.google.com/app"],
  ] as const)("opens %s and passes the Markdown to its composer", async (service, url) => {
    const create = vi.fn().mockResolvedValue({ id: 7 });
    const executeScript = vi.fn<(injection: unknown) => Promise<void>>().mockResolvedValue(undefined);
    const addListener = vi.fn<(listener: (tabId: number, info: chrome.tabs.OnUpdatedInfo) => void) => void>();
    const removeListener = vi.fn();
    vi.stubGlobal("chrome", {
      tabs: { create, onUpdated: { addListener, removeListener } },
      scripting: { executeScript },
    });

    const summary = openSummary("# Article\n\nFull text.", service);
    await vi.waitFor(() => { expect(addListener).toHaveBeenCalledOnce(); });
    const listener = addListener.mock.calls[0]?.[0];
    listener?.(8, { status: "complete" });
    expect(executeScript).not.toHaveBeenCalled();
    listener?.(7, { status: "complete" });
    await summary;

    expect(create).toHaveBeenCalledWith({ url, active: true });
    expect(executeScript).toHaveBeenCalledWith(expect.objectContaining({
      target: { tabId: 7 },
    }));
    expect(executeScript.mock.calls[0]?.[0]).toHaveProperty("args.0", expect.stringContaining("# Article\n\nFull text."));
    expect(removeListener).toHaveBeenCalledWith(listener);
  });
});
