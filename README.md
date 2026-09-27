# Page to Markdown

Chrome Manifest V3 extension that captures the current tab, isolates the main readable content, and converts it to Markdown.

Click the service logo to summarize the Markdown. The attached caret opens a dropdown with ChatGPT, Claude, and Gemini; choosing a service updates the logo. ChatGPT is selected by default each time the popup opens. Sign in to your chosen service before using it.

## Stack

- TypeScript
- Vite with `@crxjs/vite-plugin`
- ESLint flat config
- Vitest with `jsdom`
- `@mozilla/readability` for content extraction
- `turndown` plus `@joplin/turndown-plugin-gfm` for Markdown conversion

## Scripts

- `npm run dev` starts Vite development mode for the extension
- `npm run build` creates a production build in `dist/`
- `npm run check` runs TypeScript type-checking
- `npm run lint` runs ESLint
- `npm run test` runs the test suite

## Load the extension

1. Run `npm install`
2. Run `npm run build`
3. Open `chrome://extensions`
4. Enable Developer mode
5. Click Load unpacked and choose the generated `dist/` directory
