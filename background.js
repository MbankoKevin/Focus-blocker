// Hardcoded baseline rules that can never be removed via UI or storage edits
const LOCKED_RULES = [
  { term: 'reddit.com', note: 'Hard-locked by Focus Blocker.' },
  { term: 'funny cats', note: 'Search term permanently locked.' }
];

function normalizeRules(storedRules = []) {
  const merged = new Map();

  // 1. Seed immutable rules first
  for (const rule of LOCKED_RULES) {
    merged.set(rule.term.toLowerCase(), {
      term: rule.term.toLowerCase(),
      note: rule.note,
      locked: true
    });
  }

  // 2. Keep user-added rules (still undeletable once saved)
  for (const rule of storedRules) {
    if (!rule?.term) continue;
    const key = rule.term.toLowerCase();
    if (!merged.has(key)) {
      merged.set(key, {
        term: key,
        note: rule.note || 'Stay focused! This site or search is locked.',
        locked: true
      });
    }
  }

  return Array.from(merged.values());
}

async function syncLockedRules() {
  const { rules = [] } = await chrome.storage.local.get({ rules: [] });
  const enforced = normalizeRules(rules);

  const unchanged =
    rules.length === enforced.length &&
    rules.every((r, i) => r.term === enforced[i].term && r.note === enforced[i].note);

  if (!unchanged) {
    await chrome.storage.local.set({ rules: enforced });
  }
  return enforced;
}

chrome.runtime.onInstalled.addListener(() => {
  syncLockedRules();
});

chrome.runtime.onStartup.addListener(() => {
  syncLockedRules();
});

// Self-heal if anything deletes or mutates rules in storage
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.rules) {
    syncLockedRules();
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'GET_RULES') {
    syncLockedRules().then((rules) => sendResponse({ rules }));
    return true;
  }

  if (message?.type === 'ADD_RULE') {
    chrome.storage.local.get({ rules: [] }, async ({ rules }) => {
      const next = normalizeRules([...rules, message.rule]);
      await chrome.storage.local.set({ rules: next });
      sendResponse({ rules: next });
    });
    return true;
  }
});

chrome.webNavigation.onBeforeNavigate.addListener((details) => {
  if (details.frameId !== 0) return;
  if (details.url.startsWith(chrome.runtime.getURL('blocked.html'))) return;

  chrome.storage.local.get({ rules: [] }, (data) => {
    const activeRules = normalizeRules(data.rules);
    const currentUrl = details.url.toLowerCase();
    const decodedUrl = decodeURIComponent(currentUrl.replace(/\+/g, ' '));

    const match = activeRules.find((rule) => decodedUrl.includes(rule.term));
    if (match) {
      const blockedUrl =
        chrome.runtime.getURL('blocked.html') +
        `?term=${encodeURIComponent(match.term)}&note=${encodeURIComponent(match.note)}`;
      chrome.tabs.update(details.tabId, { url: blockedUrl });
    }
  });
});