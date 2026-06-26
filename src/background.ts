import { openClaudeSummary } from "@/lib/summarize";

export type SummarizeMessage = {
  readonly type: "summarize-with-claude";
  readonly markdown: string;
};

chrome.runtime.onMessage.addListener((message: SummarizeMessage) => {
  if (message.type === "summarize-with-claude") {
    void openClaudeSummary(message.markdown);
  }
});
