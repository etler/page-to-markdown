import { Readability } from "@mozilla/readability";

import { convertHtmlToMarkdown } from "@/lib/markdown";
import type { ExtractedMarkdown, PageSnapshot } from "@/lib/types";

function parseHtmlDocument(snapshot: PageSnapshot): Document {
  const parser = new DOMParser();
  const documentClone = parser.parseFromString(snapshot.html, "text/html");
  const base = documentClone.createElement("base");

  base.href = snapshot.url;
  documentClone.head.prepend(base);
  documentClone.title = snapshot.title;

  return documentClone;
}

export function extractMarkdown(snapshot: PageSnapshot): ExtractedMarkdown {
  const documentClone = parseHtmlDocument(snapshot);
  const article = new Readability(documentClone).parse();

  if (article == null) {
    throw new Error("Could not identify a readable main content area on this page.");
  }

  const articleTitle = article.title ?? snapshot.title;
  const articleText = article.textContent?.trim() ?? "";
  const articleByline = article.byline ?? null;
  const articleExcerpt = article.excerpt ?? null;
  const articleContent = article.content ?? "";

  if (articleText.length < 40) {
    throw new Error("Could not identify a readable main content area on this page.");
  }

  const articleBodyMarkdown = convertHtmlToMarkdown(articleContent);
  const markdown = [`# ${articleTitle}`, `Source: ${snapshot.url}`, articleByline, articleBodyMarkdown]
    .filter((part): part is string => part != null && part.length > 0)
    .join("\n\n");

  if (markdown.length === 0) {
    throw new Error("The main content was detected, but Markdown conversion returned an empty result.");
  }

  return {
    byline: articleByline,
    excerpt: articleExcerpt,
    markdown,
    textContent: articleText,
    title: articleTitle,
    url: snapshot.url,
  };
}
