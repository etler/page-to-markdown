const manifest = {
  manifest_version: 3,
  name: "Page to Markdown",
  version: "0.1.0",
  description: "Extract the main content from the current page and convert it to Markdown.",
  permissions: ["activeTab", "scripting", "clipboardWrite"],
  action: {
    default_popup: "src/popup/index.html",
    default_title: "Convert page to Markdown",
  },
} satisfies chrome.runtime.ManifestV3;

export default manifest;
