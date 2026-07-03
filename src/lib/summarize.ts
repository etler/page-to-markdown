const SUMMARY_INSTRUCTIONS =
  "Summarize the Markdown below. Keep every header exactly as written, but replace the content under each header with a concise bullet-point summary. Include the page URL from the Source line in your summary output.\n\n";

// ponytail: selectors track claude.ai's current DOM (ProseMirror editor + Send button);
// update both if the page markup changes.
function submitClaudePrompt(prompt: string): void {
  const deadline = Date.now() + 15000;

  const editorPoll = setInterval(() => {
    const editor = document.querySelector<HTMLElement>('div[contenteditable="true"]');

    if (editor != null) {
      clearInterval(editorPoll);
      editor.focus();

      const transfer = new DataTransfer();
      transfer.setData("text/plain", prompt);
      editor.dispatchEvent(new ClipboardEvent("paste", { clipboardData: transfer, bubbles: true, cancelable: true }));

      const sendDeadline = Date.now() + 10000;
      const sendPoll = setInterval(() => {
        const sendButton = document.querySelector<HTMLButtonElement>('button[aria-label*="Send" i]');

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
export async function openClaudeSummary(markdown: string): Promise<void> {
  const tab = await chrome.tabs.create({ url: "https://claude.ai/new", active: true });

  if (tab.id == null) {
    throw new Error("Unable to open a Claude tab.");
  }

  await waitForTabComplete(tab.id);
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: submitClaudePrompt,
    args: [SUMMARY_INSTRUCTIONS + markdown],
  });
}
