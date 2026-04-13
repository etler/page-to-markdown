function sanitizeFilenameSegment(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[^\w\s-]/gu, "")
    .trim()
    .replace(/[\s_-]+/gu, "-")
    .replace(/^-+|-+$/gu, "")
    .toLowerCase();
}

export function createMarkdownFilename(title: string): string {
  const sanitizedTitle = sanitizeFilenameSegment(title);

  if (sanitizedTitle.length === 0) {
    return "page-to-markdown.md";
  }

  return `${sanitizedTitle}.md`;
}

export function downloadMarkdown(markdown: string, title: string): void {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = createMarkdownFilename(title);
  anchor.click();

  URL.revokeObjectURL(url);
}
