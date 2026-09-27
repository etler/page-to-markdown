import { openSummary } from "@/lib/summarize";
import type { SummaryService } from "@/lib/summarize";

export interface SummarizeMessage {
  readonly markdown: string;
  readonly service: SummaryService;
}

chrome.runtime.onMessage.addListener((message: SummarizeMessage) => {
  void openSummary(message.markdown, message.service).catch(console.error);
});
