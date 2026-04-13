import { gfm } from "@joplin/turndown-plugin-gfm";
import TurndownService from "turndown";

function normalizeMarkdown(markdown: string): string {
  return markdown
    .replace(/^- {2,}/gmu, "- ")
    .replace(/^\d+\. {2,}/gmu, (match) => match.replace(/ {2,}/u, " "))
    .trim();
}

function createTurndownService(): TurndownService {
  const service = new TurndownService({
    bulletListMarker: "-",
    codeBlockStyle: "fenced",
    headingStyle: "atx",
  });

  service.use(gfm);
  service.remove(["script", "style", "noscript", "iframe"]);

  return service;
}

export function convertHtmlToMarkdown(html: string): string {
  return normalizeMarkdown(createTurndownService().turndown(html));
}
