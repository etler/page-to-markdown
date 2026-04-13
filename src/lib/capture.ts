import type { PageSnapshot } from "@/lib/types";

export function capturePageSnapshot(): PageSnapshot {
  return {
    html: document.documentElement.outerHTML,
    title: document.title,
    url: window.location.href,
  };
}
