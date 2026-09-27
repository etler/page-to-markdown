import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/extract", () => ({
  extractMarkdown: () => ({ markdown: "# Article\n\nPage content.", title: "Article" }),
}));

const sendMessage = vi.fn().mockResolvedValue(undefined);

beforeEach(async () => {
  vi.resetModules();
  document.body.innerHTML = readFileSync("src/popup/index.html", "utf8");
  vi.stubGlobal("chrome", {
    tabs: { query: vi.fn().mockResolvedValue([{ id: 1 }]) },
    scripting: { executeScript: vi.fn().mockResolvedValue([{ result: {} }]) },
    runtime: { sendMessage },
  });
  await import("@/popup/main");
  await vi.waitFor(() => {
    expect(document.querySelector<HTMLButtonElement>("#summarize-button")?.disabled).toBe(false);
  });
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("summary action", () => {
  it("defaults to ChatGPT and submits the current Markdown", () => {
    expect(document.querySelector<HTMLSelectElement>("#summary-service")?.value).toBe("ChatGPT");
    expect(document.querySelector<HTMLButtonElement>("#summarize-button")?.dataset.service).toBe("ChatGPT");
    expect(Array.from(document.querySelectorAll("#summary-service option"), (option) => option.textContent)).toEqual([
      "ChatGPT", "Claude", "Gemini",
    ]);
    document.querySelector<HTMLButtonElement>("#summarize-button")?.click();

    expect(sendMessage).toHaveBeenCalledWith({
      service: "ChatGPT",
      markdown: "# Article\n\nPage content.",
    });
  });

  it.each(["Claude", "Gemini", "ChatGPT"])("switches the logo and action to %s without submitting", (service) => {
    const select = document.querySelector<HTMLSelectElement>("#summary-service");
    if (select == null) {
      throw new Error("Missing service selector");
    }
    select.value = service;
    select.dispatchEvent(new Event("change"));

    const button = document.querySelector<HTMLButtonElement>("#summarize-button");
    expect(button?.getAttribute("aria-label")).toBe(`Summarize with ${service}`);
    expect(button?.title).toBe(`Summarize with ${service}`);
    expect(button?.dataset.service).toBe(service);
    expect(sendMessage).not.toHaveBeenCalled();
    button?.click();

    expect(sendMessage).toHaveBeenCalledWith({
      service,
      markdown: "# Article\n\nPage content.",
    });
  });

  it("reports a failure to start the summary", async () => {
    sendMessage.mockRejectedValueOnce(new Error("Service worker unavailable"));
    document.querySelector<HTMLButtonElement>("#summarize-button")?.click();

    await vi.waitFor(() => {
      expect(document.querySelector("#status")?.textContent).toBe("Unable to open ChatGPT. Please try again.");
    });
  });
});
