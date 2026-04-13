import "@/popup/popup.css";

import { capturePageSnapshot } from "@/lib/capture";
import { downloadMarkdown } from "@/lib/download";
import { extractMarkdown } from "@/lib/extract";
import type { ExtractedMarkdown, PageSnapshot } from "@/lib/types";

function requireElement<TElement extends Element>(element: TElement | null, selector: string): TElement {
  if (element == null) {
    throw new Error(`Missing required popup element: ${selector}`);
  }

  return element;
}

const convertButton = requireElement(document.querySelector<HTMLButtonElement>("#convert-button"), "#convert-button");
const copyButton = requireElement(document.querySelector<HTMLButtonElement>("#copy-button"), "#copy-button");
const downloadButton = requireElement(document.querySelector<HTMLButtonElement>("#download-button"), "#download-button");
const markdownOutput = requireElement(document.querySelector<HTMLTextAreaElement>("#markdown-output"), "#markdown-output");
const status = requireElement(document.querySelector<HTMLParagraphElement>("#status"), "#status");
const meta = requireElement(document.querySelector<HTMLElement>("#meta"), "#meta");
const resultTitle = requireElement(document.querySelector<HTMLHeadingElement>("#result-title"), "#result-title");
const resultUrl = requireElement(document.querySelector<HTMLParagraphElement>("#result-url"), "#result-url");

function setStatus(message: string): void {
  status.textContent = message;
}

function renderResult(result: ExtractedMarkdown): void {
  markdownOutput.value = result.markdown;
  resultTitle.textContent = result.title;
  resultUrl.textContent = result.url;
  meta.hidden = false;
  copyButton.disabled = false;
  downloadButton.disabled = false;
}

async function getActiveTabId(): Promise<number> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (tab?.id == null) {
    throw new Error("No active tab was available.");
  }

  return tab.id;
}

async function captureActiveTabSnapshot(): Promise<PageSnapshot> {
  const tabId = await getActiveTabId();
  const [result] = await chrome.scripting.executeScript({
    target: { tabId },
    func: capturePageSnapshot,
  });

  if (result?.result == null) {
    throw new Error("Unable to read the current page. Try a normal web page instead of a browser-internal tab.");
  }

  return result.result;
}

async function handleConvertClick(): Promise<void> {
  setStatus("Capturing the current tab...");
  convertButton.disabled = true;
  copyButton.disabled = true;
  downloadButton.disabled = true;

  try {
    const snapshot = await captureActiveTabSnapshot();
    const result = extractMarkdown(snapshot);

    renderResult(result);
    setStatus("Markdown ready.");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong while converting the page.";
    setStatus(message);
  } finally {
    convertButton.disabled = false;
  }
}

async function handleCopyClick(): Promise<void> {
  if (markdownOutput.value.length === 0) {
    return;
  }

  await navigator.clipboard.writeText(markdownOutput.value);
  setStatus("Markdown copied to the clipboard.");
}

function handleDownloadClick(): void {
  if (markdownOutput.value.length === 0) {
    return;
  }

  downloadMarkdown(markdownOutput.value, resultTitle.textContent);
  setStatus("Markdown downloaded.");
}

convertButton.addEventListener("click", () => {
  void handleConvertClick();
});

copyButton.addEventListener("click", () => {
  void handleCopyClick();
});

downloadButton.addEventListener("click", () => {
  handleDownloadClick();
});
