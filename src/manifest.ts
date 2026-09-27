const manifest = {
  manifest_version: 3,
  name: "Page to Markdown",
  version: "0.1.0",
  description: "Extract the main content from the current page and convert it to Markdown.",
  permissions: ["activeTab", "scripting", "clipboardWrite"],
  host_permissions: ["https://chatgpt.com/*", "https://claude.ai/*", "https://gemini.google.com/*"],
  background: {
    service_worker: "src/background.ts",
    type: "module",
  },
  icons: {
    "16": "assets/icons/generated/icon-16.png",
    "32": "assets/icons/generated/icon-32.png",
    "48": "assets/icons/generated/icon-48.png",
    "128": "assets/icons/generated/icon-128.png",
  },
  action: {
    default_popup: "src/popup/index.html",
    default_title: "Convert page to Markdown",
    default_icon: {
      "16": "assets/icons/generated/icon-16.png",
      "32": "assets/icons/generated/icon-32.png",
    },
  },
} satisfies chrome.runtime.ManifestV3;

export default manifest;
