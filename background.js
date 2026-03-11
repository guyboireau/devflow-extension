// DevFlow — Background Service Worker
import ExtPay from './ExtPay.js';

const extpay = ExtPay('devflow');
extpay.startBackground();

// Context menu for code extraction
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'df-extract-snippet',
    title: 'Save as DevFlow snippet',
    contexts: ['selection']
  });

  chrome.contextMenus.create({
    id: 'df-format-json',
    title: 'Format JSON (copy to clipboard)',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'df-extract-snippet' && info.selectionText) {
    const snippet = {
      id: Date.now().toString(),
      name: info.selectionText.trim().substring(0, 40).replace(/\n/g, ' '),
      code: info.selectionText,
      lang: 'txt',
      url: tab?.url || '',
      created: Date.now()
    };

    const data = await chrome.storage.local.get(['df_snippets', 'df_pro']);
    const snippets = data.df_snippets || [];
    const limit = data.df_pro ? 100 : 10;
    snippets.unshift(snippet);
    await chrome.storage.local.set({ df_snippets: snippets.slice(0, limit) });
  }

  if (info.menuItemId === 'df-format-json' && info.selectionText) {
    try {
      const formatted = JSON.stringify(JSON.parse(info.selectionText.trim()), null, 2);
      // Copy to clipboard via content script
      if (tab?.id) {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: (text) => navigator.clipboard.writeText(text),
          args: [formatted]
        });
      }
    } catch (e) {
      // Not valid JSON - ignore
    }
  }
});

// Handle keyboard shortcut
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'extract-snippet') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => window.getSelection()?.toString() || ''
      });

      const selected = result?.result;
      if (selected?.trim()) {
        const snippet = {
          id: Date.now().toString(),
          name: selected.trim().substring(0, 40).replace(/\n/g, ' '),
          code: selected,
          lang: 'txt',
          url: tab.url,
          created: Date.now()
        };

        const data = await chrome.storage.local.get(['df_snippets', 'df_pro']);
        const snippets = data.df_snippets || [];
        const limit = data.df_pro ? 100 : 10;
        snippets.unshift(snippet);
        await chrome.storage.local.set({ df_snippets: snippets.slice(0, limit) });
      }
    }
  }
});
