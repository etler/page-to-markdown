export interface PageSnapshot {
  html: string;
  title: string;
  url: string;
}

export interface ExtractedMarkdown {
  byline: string | null;
  excerpt: string | null;
  markdown: string;
  textContent: string;
  title: string;
  url: string;
}
