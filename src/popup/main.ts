import "@/popup/popup.css";

import type { SummarizeMessage } from "@/background";
import { capturePageSnapshot } from "@/lib/capture";
import { downloadMarkdown } from "@/lib/download";
import { extractMarkdown } from "@/lib/extract";
import { SUMMARY_SERVICES } from "@/lib/summarize";
import type { PageSnapshot } from "@/lib/types";

function requireElement<TElement extends Element>(element: TElement | null, selector: string): TElement {
  if (element == null) {
    throw new Error(`Missing required popup element: ${selector}`);
  }

  return element;
}

const copyButton = requireElement(document.querySelector<HTMLButtonElement>("#copy-button"), "#copy-button");
const downloadButton = requireElement(document.querySelector<HTMLButtonElement>("#download-button"), "#download-button");
const summarizeButton = requireElement(document.querySelector<HTMLButtonElement>("#summarize-button"), "#summarize-button");
const serviceSelect = requireElement(document.querySelector<HTMLSelectElement>("#summary-service"), "#summary-service");
const markdownOutput = requireElement(document.querySelector<HTMLTextAreaElement>("#markdown-output"), "#markdown-output");
const status = requireElement(document.querySelector<HTMLParagraphElement>("#status"), "#status");
let markdownTitle = "";

serviceSelect.replaceChildren(...SUMMARY_SERVICES.map(({ name }) => new Option(name, name)));

function updateSummaryLabel(): void {
  const label = `Summarize with ${serviceSelect.value}`;
  summarizeButton.setAttribute("aria-label", label);
  summarizeButton.title = label;
  summarizeButton.dataset.service = serviceSelect.value;
}

serviceSelect.addEventListener("change", updateSummaryLabel);
updateSummaryLabel();

function setStatus(message: string): void {
  status.textContent = message;
}

function renderResult(markdown: string, title: string): void {
  markdownTitle = title;
  markdownOutput.hidden = false;
  markdownOutput.value = markdown;
  copyButton.disabled = false;
  downloadButton.disabled = false;
  summarizeButton.disabled = false;
}

async function tryAutoCopy(markdown: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(markdown);
    return true;
  } catch {
    return false;
  }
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
  copyButton.disabled = true;
  downloadButton.disabled = true;
  summarizeButton.disabled = true;

  try {
    const snapshot = await captureActiveTabSnapshot();
    const result = extractMarkdown(snapshot);

    renderResult(result.markdown, result.title);
    const wasCopied = await tryAutoCopy(result.markdown);

    setStatus(wasCopied ? "Markdown copied to the clipboard." : "Markdown ready.");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong while converting the page.";
    setStatus(message);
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

  downloadMarkdown(markdownOutput.value, markdownTitle);
  setStatus("Markdown downloaded.");
}

async function handleSummarizeClick(): Promise<void> {
  const service = SUMMARY_SERVICES.find(({ name }) => name === serviceSelect.value);

  if (markdownOutput.value.length === 0 || service == null) {
    return;
  }

  const message: SummarizeMessage = { markdown: markdownOutput.value, service: service.name };
  setStatus(`Opening ${service.name} to summarize...`);

  try {
    await chrome.runtime.sendMessage(message);
  } catch {
    setStatus(`Unable to open ${service.name}. Please try again.`);
  }
}

copyButton.addEventListener("click", () => {
  void handleCopyClick();
});

downloadButton.addEventListener("click", () => {
  handleDownloadClick();
});

summarizeButton.addEventListener("click", () => {
  void handleSummarizeClick();
});

void handleConvertClick();
