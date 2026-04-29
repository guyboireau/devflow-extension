// DevFlow — GitHub/GitLab Content Script Enhancements

(() => {
  let settings = {};

  init();

  async function init() {
    const data = await chrome.storage.local.get('df_gh_settings');
    settings = data.df_gh_settings || {};

    // Wait for page to settle
    await new Promise(r => setTimeout(r, 1000));

    if (isGitHub()) {
      if (settings.copyPath !== false) injectCopyPathButtons();
      if (settings.quickApprove !== false) injectQuickApprove();
      if (settings.fileTree !== false) injectFileTree();
    }

    // Re-run on navigation (GitHub SPA) — debounced to avoid jank
    let debounceTimer;
    const observer = new MutationObserver(() => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (settings.copyPath !== false) injectCopyPathButtons();
      }, 300);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function isGitHub() {
    return location.hostname === 'github.com';
  }

  // --- Quick Copy File Path ---
  function injectCopyPathButtons() {
    // PR file headers
    const fileHeaders = document.querySelectorAll('.file-header:not([data-df-enhanced])');
    for (const header of fileHeaders) {
      header.setAttribute('data-df-enhanced', 'true');
      const pathEl = header.querySelector('.file-info a, .file-info .Link--primary');
      if (!pathEl) continue;

      const btn = document.createElement('button');
      btn.className = 'df-copy-path';
      btn.textContent = '📋';
      btn.title = 'Copy file path';
      btn.style.cssText = 'background:none;border:none;cursor:pointer;font-size:14px;padding:2px 4px;opacity:0.6;margin-left:4px;';
      btn.addEventListener('mouseenter', () => btn.style.opacity = '1');
      btn.addEventListener('mouseleave', () => btn.style.opacity = '0.6');
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const path = pathEl.textContent.trim();
        navigator.clipboard.writeText(path);
        btn.textContent = '✓';
        setTimeout(() => btn.textContent = '📋', 1500);
      });

      pathEl.parentElement.appendChild(btn);
    }

    // Repository file listing
    const fileRows = document.querySelectorAll('.react-directory-row:not([data-df-enhanced])');
    for (const row of fileRows) {
      row.setAttribute('data-df-enhanced', 'true');
      const link = row.querySelector('a.Link--primary');
      if (!link) continue;

      const btn = document.createElement('button');
      btn.className = 'df-copy-path';
      btn.textContent = '📋';
      btn.title = 'Copy file path';
      btn.style.cssText = 'background:none;border:none;cursor:pointer;font-size:12px;padding:2px;opacity:0;transition:opacity 0.15s;margin-left:4px;';
      
      row.addEventListener('mouseenter', () => btn.style.opacity = '0.6');
      row.addEventListener('mouseleave', () => btn.style.opacity = '0');
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        navigator.clipboard.writeText(link.textContent.trim());
        btn.textContent = '✓';
        setTimeout(() => btn.textContent = '📋', 1500);
      });

      link.parentElement.appendChild(btn);
    }
  }

  // --- Quick Approve ---
  function injectQuickApprove() {
    // Only on PR pages
    if (!location.pathname.includes('/pull/')) return;

    const reviewMenu = document.querySelector('.pr-review-tools:not([data-df-enhanced])');
    if (!reviewMenu) return;
    reviewMenu.setAttribute('data-df-enhanced', 'true');

    const btn = document.createElement('button');
    btn.textContent = '✅ Quick Approve';
    btn.style.cssText = `
      background: #238636;
      color: #fff;
      border: 1px solid #238636;
      border-radius: 6px;
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      margin-left: 8px;
    `;
    btn.addEventListener('click', () => {
      // Open review dialog with approve
      const reviewBtn = document.querySelector('[name="pull_request_review[event]"][value="approve"]');
      if (reviewBtn) {
        reviewBtn.click();
        const submitBtn = reviewBtn.closest('form')?.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.click();
      }
    });

    reviewMenu.appendChild(btn);
  }

  // --- File Tree for PR Diffs ---
  function injectFileTree() {
    if (!location.pathname.includes('/pull/') || !location.pathname.includes('/files')) return;
    if (document.querySelector('.df-file-tree')) return;

    const files = document.querySelectorAll('.file-header .file-info a, .file-header .file-info .Link--primary');
    if (files.length === 0) return;

    const tree = document.createElement('div');
    tree.className = 'df-file-tree';
    tree.style.cssText = `
      position: fixed;
      left: 0;
      top: 60px;
      width: 260px;
      max-height: calc(100vh - 80px);
      overflow-y: auto;
      background: #0d1117;
      border-right: 1px solid #30363d;
      padding: 12px;
      font-size: 12px;
      z-index: 100;
    `;

    const header = document.createElement('div');
    header.style.cssText = 'font-weight:700;color:#c9d1d9;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;';
    header.innerHTML = `Files (${files.length}) <button id="df-tree-close" style="background:none;border:none;color:#8b949e;cursor:pointer;font-size:14px;">✕</button>`;
    tree.appendChild(header);

    for (const fileEl of files) {
      const path = fileEl.textContent.trim();
      const link = document.createElement('a');
      link.href = fileEl.href || '#';
      link.textContent = path.split('/').pop();
      link.title = path;
      link.style.cssText = 'display:block;padding:3px 6px;color:#8b949e;text-decoration:none;border-radius:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
      link.addEventListener('mouseenter', () => link.style.background = '#161b22');
      link.addEventListener('mouseleave', () => link.style.background = '');
      tree.appendChild(link);
    }

    document.body.appendChild(tree);

    tree.querySelector('#df-tree-close').addEventListener('click', () => tree.remove());
  }
})();
