import { describe, expect, it, vi } from "vitest";

import { createMarkdownFilename, downloadMarkdown } from "@/lib/download";

describe("createMarkdownFilename", () => {
  it("creates a kebab-case markdown filename from the title", () => {
    expect(createMarkdownFilename("Readable Pages Need Structure")).toBe("readable-pages-need-structure.md");
  });

  it("falls back when the title has no usable filename characters", () => {
    expect(createMarkdownFilename("!!!")).toBe("page-to-markdown.md");
  });
});

describe("downloadMarkdown", () => {
  it("creates a blob url and triggers a download", () => {
    const click = vi.fn();
    const anchor = {
      click,
      download: "",
      href: "",
    } as unknown as HTMLAnchorElement;
    const createElement = vi.spyOn(document, "createElement").mockReturnValue(anchor);
    const createObjectURL = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:markdown");
    const revokeObjectURL = vi.spyOn(URL, "revokeObjectURL").mockImplementation(vi.fn());

    downloadMarkdown("# Hello", "Readable Pages Need Structure");

    expect(createElement).toHaveBeenCalledWith("a");
    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:markdown");
  });
});
