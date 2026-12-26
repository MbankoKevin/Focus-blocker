# Focus Blocker

A lightweight **Manifest V3** Chrome extension that locks distracting websites and search keywords behind a custom reminder screen.

## Features
- **URL & Keyword Blocking:** Intercepts navigation and decoded search queries across sites.
- **Custom Pop-Up Note:** Redirects blocked visits to a clean lock screen displaying your personal note and the matched rule.
- **Undeletable Rules:** Removes UI delete controls and keeps a hardcoded `LOCKED_RULES` list that automatically self-heals via `chrome.storage.onChanged` if modified or cleared.
- **Zero External Dependencies:** Built with plain HTML, CSS, and JavaScript.

## Installation
1. Clone or download this repository.
2. Open `chrome://extensions/` in Chrome.
3. Enable **Developer mode** (top-right).
4. Click **Load unpacked** and select the project folder.

## Usage
Click the extension icon in your toolbar, enter a URL or keyword (e.g., `reddit.com`), add your custom lock note, and click **Add Block**.