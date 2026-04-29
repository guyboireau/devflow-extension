// DevFlow — Popup Logic

const extpay = ExtPay('devflow');
const FREE_SNIPPET_LIMIT = 10;
let isPro = false;

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const user = await extpay.getUser();
    isPro = user.paid;
  } catch (e) {
    isPro = false;
  }
  if (isPro) {
    document.getElementById('premiumBanner').classList.add('hidden');
    document.querySelectorAll('.premium-item').forEach(el => {
      el.style.opacity = '1';
      el.querySelector('input').disabled = false;
    });
  }

  loadSnippets();
  loadGhSettings();
  setupTimestamp();
  setupListeners();
});

// ========================
// PR Template Generator
// ========================
function generatePrTemplate() {
  const type = document.getElementById('prType').value;
  const title = document.getElementById('prTitle').value.trim();
  const summary = document.getElementById('prSummary').value.trim();
  const issue = document.getElementById('prIssue').value.trim();
  const breaking = document.getElementById('prBreaking').checked;
  const tests = document.getElementById('prTests').checked;
  const docs = document.getElementById('prDocs').checked;

  const typeEmoji = { feature: '✨', bugfix: '🐛', refactor: '♻️', docs: '📚', hotfix: '🚨', chore: '🔧' };

  let template = `## ${typeEmoji[type] || '📝'} ${type.charAt(0).toUpperCase() + type.slice(1)}: ${title || 'Description'}\n\n`;
  template += `### Summary\n${summary || '_Describe your changes here..._'}\n\n`;
  
  if (issue) {
    template += `### Related Issue\nCloses ${issue}\n\n`;
  }

  template += `### Changes\n- \n\n`;
  template += `### Type of Change\n`;
  template += `- [${type === 'feature' ? 'x' : ' '}] New feature\n`;
  template += `- [${type === 'bugfix' ? 'x' : ' '}] Bug fix\n`;
  template += `- [${type === 'refactor' ? 'x' : ' '}] Refactoring\n`;
  template += `- [${breaking ? 'x' : ' '}] Breaking change\n\n`;

  template += `### Checklist\n`;
  template += `- [${tests ? 'x' : ' '}] Tests added/updated\n`;
  template += `- [${docs ? 'x' : ' '}] Documentation updated\n`;
  template += `- [ ] Self-reviewed code\n`;
  template += `- [ ] No new warnings\n`;

  return template;
}

// ========================
// Commit Message Generator
// ========================
function generateCommitMessage() {
  const type = document.querySelector('.commit-type.active')?.dataset.type || 'feat';
  const scope = document.getElementById('commitScope').value.trim();
  const desc = document.getElementById('commitDesc').value.trim();
  const body = document.getElementById('commitBody').value.trim();

  let msg = type;
  if (scope) msg += `(${scope})`;
  msg += `: ${desc || 'description'}`;
  if (body) msg += `\n\n${body}`;

  return msg;
}

// ========================
// JSON Formatter
// ========================
function formatJson(minify = false) {
  const input = document.getElementById('jsonInput').value.trim();
  const output = document.getElementById('jsonOutput');
  
  if (!input) {
    output.value = '';
    return;
  }

  try {
    const parsed = JSON.parse(input);
    output.value = minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
    output.style.color = '#a1a1aa';
  } catch (e) {
    output.value = `Error: ${e.message}`;
    output.style.color = '#ef4444';
  }
}

// ========================
// Base64 Tool
// ========================
function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  const bin = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  return btoa(bin);
}

function base64ToUtf8(str) {
  const bin = atob(str);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function base64Encode() {
  const input = document.getElementById('base64Input').value;
  try {
    document.getElementById('base64Output').value = utf8ToBase64(input);
  } catch (e) {
    document.getElementById('base64Output').value = `Error: ${e.message}`;
  }
}

function base64Decode() {
  const input = document.getElementById('base64Input').value.trim();
  try {
    document.getElementById('base64Output').value = base64ToUtf8(input);
  } catch (e) {
    document.getElementById('base64Output').value = `Error: Invalid Base64 string`;
  }
}

// ========================
// Timestamp Converter
// ========================
function setupTimestamp() {
  const display = document.getElementById('currentTimestamp');
  const update = () => {
    display.textContent = Math.floor(Date.now() / 1000);
  };
  update();
  setInterval(update, 1000);
  
  display.addEventListener('click', () => {
    copyToClipboard(display.textContent);
    display.classList.add('flash');
    setTimeout(() => display.classList.remove('flash'), 300);
  });
}

function convertTimestamp() {
  const input = document.getElementById('tsInput').value.trim();
  const output = document.getElementById('tsOutput');
  
  if (!input) { output.textContent = ''; return; }

  // Try as Unix timestamp
  const asNum = Number(input);
  if (!isNaN(asNum) && asNum > 0) {
    const ms = asNum > 1e12 ? asNum : asNum * 1000; // support seconds and milliseconds
    const date = new Date(ms);
    output.textContent = [
      `UTC:   ${date.toISOString()}`,
      `Local: ${date.toLocaleString()}`,
      `Unix:  ${Math.floor(ms / 1000)}`,
      `ms:    ${ms}`
    ].join('\n');
    return;
  }

  // Try as date string
  const date = new Date(input);
  if (!isNaN(date.getTime())) {
    output.textContent = [
      `Unix:  ${Math.floor(date.getTime() / 1000)}`,
      `ms:    ${date.getTime()}`,
      `ISO:   ${date.toISOString()}`,
      `Local: ${date.toLocaleString()}`
    ].join('\n');
    return;
  }

  output.textContent = 'Invalid input';
}

// ========================
// Snippets
// ========================
async function loadSnippets() {
  const data = await chrome.storage.local.get('df_snippets');
  const snippets = data.df_snippets || [];
  const list = document.getElementById('snippetList');
  const count = document.getElementById('snippetCount');
  
  count.textContent = snippets.length;
  list.innerHTML = '';

  if (snippets.length === 0) {
    list.innerHTML = '<p style="color:#3f3f46;font-size:11px;padding:6px">No snippets saved. Select code on any page and use ⌘⇧E to extract.</p>';
    return;
  }

  for (const snippet of snippets.slice(0, isPro ? 100 : FREE_SNIPPET_LIMIT)) {
    const item = document.createElement('div');
    item.className = 'snippet-item';
    item.innerHTML = `
      <span class="snippet-lang">${escapeHtml(snippet.lang || 'txt')}</span>
      <span class="snippet-name">${escapeHtml(snippet.name)}</span>
      <button class="copy-snip" title="Copy">📋</button>
      <button class="del-snip" title="Delete">✕</button>
    `;

    item.querySelector('.copy-snip').addEventListener('click', () => {
      copyToClipboard(snippet.code);
    });

    item.querySelector('.del-snip').addEventListener('click', async () => {
      const d = await chrome.storage.local.get('df_snippets');
      const s = (d.df_snippets || []).filter(s => s.id !== snippet.id);
      await chrome.storage.local.set({ df_snippets: s });
      loadSnippets();
    });

    list.appendChild(item);
  }
}

// ========================
// GitHub Settings
// ========================
async function loadGhSettings() {
  const data = await chrome.storage.local.get('df_gh_settings');
  const settings = data.df_gh_settings || {};
  document.getElementById('ghFileTree').checked = settings.fileTree !== false;
  document.getElementById('ghCopyPath').checked = settings.copyPath !== false;
  document.getElementById('ghQuickApprove').checked = settings.quickApprove !== false;
}

async function saveGhSettings() {
  await chrome.storage.local.set({
    df_gh_settings: {
      fileTree: document.getElementById('ghFileTree').checked,
      copyPath: document.getElementById('ghCopyPath').checked,
      quickApprove: document.getElementById('ghQuickApprove').checked
    }
  });
}

// ========================
// Code Extraction
// ========================
async function extractCodeFromPage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  try {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const sel = window.getSelection();
        return sel ? sel.toString() : '';
      }
    });

    const selectedText = result?.result || '';
    if (!selectedText.trim()) return;

    const lang = detectLanguage(selectedText);
    const snippet = {
      id: Date.now().toString(),
      name: selectedText.trim().substring(0, 40).replace(/\n/g, ' '),
      code: selectedText,
      lang,
      url: tab.url,
      created: Date.now()
    };

    const data = await chrome.storage.local.get('df_snippets');
    const snippets = data.df_snippets || [];
    snippets.unshift(snippet);
    await chrome.storage.local.set({ df_snippets: snippets.slice(0, isPro ? 100 : FREE_SNIPPET_LIMIT) });
    loadSnippets();
    copyToClipboard(selectedText);
  } catch (e) {
    console.warn('Extract error:', e);
  }
}

function detectLanguage(code) {
  if (/^\s*(import|export|const|let|var|function|=>|async)\b/.test(code)) return 'js';
  if (/^\s*(def |class |import |from |print\()/.test(code)) return 'py';
  if (/^\s*(<\/?[a-z]|<!DOCTYPE)/i.test(code)) return 'html';
  if (/^\s*\{[\s\S]*"[\w]+"/.test(code)) return 'json';
  if (/^\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER)\b/i.test(code)) return 'sql';
  if (/^\s*(package|func |type |import ")/m.test(code)) return 'go';
  if (/^\s*(fn |let mut |use |impl |struct )/m.test(code)) return 'rs';
  if (/^\s*#include|int main|void |printf/m.test(code)) return 'c';
  if (/^\s*(\.[a-z-]+\s*\{|#[a-z]|@media|@import)/i.test(code)) return 'css';
  if (/^\s*(apiVersion|kind:|metadata:)/m.test(code)) return 'yaml';
  if (/^\s*(FROM |RUN |CMD |COPY |WORKDIR )/m.test(code)) return 'docker';
  return 'txt';
}

// ========================
// Panel Management
// ========================
function showPanel(id) {
  document.querySelectorAll('.panel').forEach(p => p.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

function hidePanel(id) {
  document.getElementById(id).classList.add('hidden');
}

// ========================
// Listeners
// ========================
function setupListeners() {
  // Quick Actions
  document.getElementById('btnPrTemplate').addEventListener('click', () => showPanel('prPanel'));
  document.getElementById('btnCodeSnippet').addEventListener('click', extractCodeFromPage);
  document.getElementById('btnCommitMsg').addEventListener('click', () => showPanel('commitPanel'));
  document.getElementById('btnJsonFormat').addEventListener('click', () => showPanel('jsonPanel'));
  document.getElementById('btnBase64').addEventListener('click', () => showPanel('base64Panel'));
  document.getElementById('btnTimestamp').addEventListener('click', () => showPanel('timestampPanel'));

  // Close panels
  document.getElementById('closePr').addEventListener('click', () => hidePanel('prPanel'));
  document.getElementById('closeCommit').addEventListener('click', () => hidePanel('commitPanel'));
  document.getElementById('closeJson').addEventListener('click', () => hidePanel('jsonPanel'));
  document.getElementById('closeBase64').addEventListener('click', () => hidePanel('base64Panel'));
  document.getElementById('closeTimestamp').addEventListener('click', () => hidePanel('timestampPanel'));

  // PR Template
  document.getElementById('btnGeneratePr').addEventListener('click', () => {
    const template = generatePrTemplate();
    document.getElementById('prOutput').value = template;
    copyToClipboard(template);
    flashButton(document.getElementById('btnGeneratePr'), '✓ Copied!');
  });

  // Commit Message
  document.querySelectorAll('.commit-type').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.commit-type').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.getElementById('btnGenerateCommit').addEventListener('click', () => {
    const msg = generateCommitMessage();
    document.getElementById('commitOutput').textContent = msg;
    copyToClipboard(msg);
    flashButton(document.getElementById('btnGenerateCommit'), '✓ Copied!');
  });

  // JSON
  document.getElementById('btnJsonPretty').addEventListener('click', () => formatJson(false));
  document.getElementById('btnJsonMinify').addEventListener('click', () => formatJson(true));
  document.getElementById('btnJsonCopy').addEventListener('click', () => {
    copyToClipboard(document.getElementById('jsonOutput').value);
  });

  // Base64
  document.getElementById('btnEncode').addEventListener('click', base64Encode);
  document.getElementById('btnDecode').addEventListener('click', base64Decode);
  document.getElementById('btnB64Copy').addEventListener('click', () => {
    copyToClipboard(document.getElementById('base64Output').value);
  });

  // Timestamp
  document.getElementById('btnConvertTs').addEventListener('click', convertTimestamp);

  // GitHub settings
  ['ghFileTree', 'ghCopyPath', 'ghQuickApprove'].forEach(id => {
    document.getElementById(id).addEventListener('change', saveGhSettings);
  });

  // Upgrade
  document.getElementById('btnUpgrade').addEventListener('click', () => {
    extpay.openPaymentPage();
  });
}

// ========================
// Helpers
// ========================
async function copyToClipboard(text) {
  await navigator.clipboard.writeText(text);
}

function flashButton(btn, text) {
  const orig = btn.textContent;
  btn.textContent = text;
  btn.style.background = '#059669';
  setTimeout(() => {
    btn.textContent = orig;
    btn.style.background = '';
  }, 1500);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
