import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { extractMarkdown } from "@/lib/extract";
import { convertHtmlToMarkdown } from "@/lib/markdown";

function loadFixture(name: string): string {
  return readFileSync(resolve(__dirname, "fixtures", name), "utf8");
}

describe("convertHtmlToMarkdown", () => {
  it("converts rich HTML to markdown", () => {
    const markdown = convertHtmlToMarkdown("<h1>Hello</h1><p><strong>World</strong></p>");

    expect(markdown).toContain("# Hello");
    expect(markdown).toContain("**World**");
  });
});

describe("extractMarkdown", () => {
  it("extracts the main article content and converts it to markdown", () => {
    const result = extractMarkdown({
      html: loadFixture("article.html"),
      title: "Testing Article",
      url: "https://example.com/posts/testing-article",
    });

    expect(result.title).toBe("Testing Article");
    expect(result.markdown).toContain("# Readable Pages Need Structure");
    expect(result.markdown).toContain("Source: https://example.com/posts/testing-article");
    expect(result.markdown).toContain("## Why it helps");
    expect(result.markdown).toContain("- Keeps headings");
    expect(result.markdown).toContain("```");
    expect(result.markdown).not.toContain("Pricing");
  });

  it("throws when no meaningful article content is found", () => {
    expect(() =>
      extractMarkdown({
        html: "<html><body><nav>Links only</nav></body></html>",
        title: "Empty",
        url: "https://example.com/empty",
      }),
    ).toThrow("Could not identify a readable main content area on this page.");
  });
});
