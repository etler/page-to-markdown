const SUMMARY_INSTRUCTIONS =
  "Summarize the Markdown below. Keep every header exactly as written, but replace the content under each header with a concise bullet-point summary. Include the page URL from the Source line in your summary output.\n\n";

export const SUMMARY_SERVICES = [
  {
    name: "ChatGPT",
    url: "https://chatgpt.com/",
    editorSelector: '#prompt-textarea[contenteditable="true"], [role="textbox"][contenteditable="true"]',
    sendSelector: 'button[data-testid="send-button"], button[aria-label="Send"]',
  },
  {
    name: "Claude",
    url: "https://claude.ai/new",
    editorSelector: 'div[contenteditable="true"]',
    sendSelector: 'button[aria-label*="Send" i]',
  },
  {
    name: "Gemini",
    url: "https://gemini.google.com/app",
    editorSelector: '.ql-editor[contenteditable="true"]',
    sendSelector: 'button.send-button',
  },
] as const;

export type SummaryService = (typeof SUMMARY_SERVICES)[number]["name"];

// Injected functions must be self-contained; site-specific selectors travel with the prompt.
function submitPrompt(prompt: string, editorSelector: string, sendSelector: string): void {
  const deadline = Date.now() + 15000;

  const editorPoll = setInterval(() => {
    const editor = document.querySelector<HTMLElement>(editorSelector);

    if (editor != null) {
      clearInterval(editorPoll);
      editor.focus();

      const transfer = new DataTransfer();
      transfer.setData("text/plain", prompt);
      editor.dispatchEvent(new ClipboardEvent("paste", { clipboardData: transfer, bubbles: true, cancelable: true }));

      const sendDeadline = Date.now() + 10000;
      const sendPoll = setInterval(() => {
        const sendButton = document.querySelector<HTMLButtonElement>(sendSelector);

        if (sendButton != null && !sendButton.disabled) {
          clearInterval(sendPoll);
          sendButton.click();
        } else if (Date.now() > sendDeadline) {
          clearInterval(sendPoll);
        }
      }, 200);
    } else if (Date.now() > deadline) {
      clearInterval(editorPoll);
    }
  }, 200);
}

function waitForTabComplete(tabId: number): Promise<void> {
  return new Promise((resolve) => {
    const listener = (updatedTabId: number, info: chrome.tabs.OnUpdatedInfo): void => {
      if (updatedTabId === tabId && info.status === "complete") {
        chrome.tabs.onUpdated.removeListener(listener);
        resolve();
      }
    };

    chrome.tabs.onUpdated.addListener(listener);
  });
}

// Runs in the background service worker, which outlives the popup and is
// independent of tab focus, so the foreground tab can be driven safely.
export async function openSummary(markdown: string, serviceName: SummaryService): Promise<void> {
  const service = SUMMARY_SERVICES.find(({ name }) => name === serviceName);

  if (service == null) {
    throw new Error("Unknown summary service.");
  }

  const tab = await chrome.tabs.create({ url: service.url, active: true });

  if (tab.id == null) {
    throw new Error(`Unable to open a ${service.name} tab.`);
  }

  await waitForTabComplete(tab.id);
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: submitPrompt,
    args: [SUMMARY_INSTRUCTIONS + markdown, service.editorSelector, service.sendSelector],
  });
}
