# ⚡ DevFlow — Developer Productivity Tools

> PR templates, commit messages, JSON formatter, code snippets, GitHub enhancements — all in one extension. Built for devs, by devs.

![Chrome Web Store](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🎯 Problem

Developers constantly switch between tools: copy a file path from GitHub, format JSON in a web tool, write commit messages from memory, manually create PR descriptions. **DevFlow puts all these micro-tools in one popup**, accessible anywhere with one click.

## ✨ Features

### Free Tier
| Feature | Description |
|---------|-------------|
| 📝 **PR Template Generator** | Generate structured PR descriptions (Feature, Bug fix, Refactor, Docs, Hotfix, Chore) |
| 💬 **Conventional Commit** | Build commit messages with type, scope, description, body |
| 🔧 **JSON Formatter** | Pretty print or minify JSON, with error detection |
| 🔐 **Base64 Encode/Decode** | Quick Base64 conversions |
| 🕐 **Timestamp Converter** | Unix ↔ human date, live display, click-to-copy |
| ✂️ **Code Snippet Extractor** | Select code on any page → save as snippet (10 max) |
| 📋 **GitHub: Copy File Path** | 📋 button on every file in GitHub repositories and PRs |
| ✅ **GitHub: Quick Approve** | One-click PR approval button |
| 📂 **GitHub: File Tree** | File tree sidebar in PR diff views |
| 🖱️ **Context Menu** | Right-click → "Save as DevFlow snippet" / "Format JSON" |
| 🔍 **Auto Language Detection** | Detects JS, Python, HTML, CSS, Go, Rust, SQL, YAML, Docker... |

### Pro Tier — €9/month
| Feature | Description |
|---------|-------------|
| 📊 **PR Analytics** | Dashboard with PR stats and review metrics |
| 🏷️ **Auto-Label PRs** | Automatically label PRs based on changed files |
| 💯 **100 Snippets** | Store up to 100 code snippets (vs 10 free) |
| 👥 **Team Templates** | Shared PR/commit templates across your team |

## 📸 Screenshot

```
┌────────────────────────────────────┐
│ ⚡ DevFlow                    v1.0 │
│ Developer productivity toolkit     │
│                                    │
│ Quick Actions                      │
│ ┌────────┐ ┌────────┐ ┌────────┐ │
│ │  📝    │ │  ✂️    │ │  💬    │ │
│ │PR Tmpl │ │Extract │ │Commit  │ │
│ └────────┘ └────────┘ └────────┘ │
│ ┌────────┐ ┌────────┐ ┌────────┐ │
│ │  🔧    │ │  🔐    │ │  🕐    │ │
│ │ JSON   │ │Base64  │ │Timestmp│ │
│ └────────┘ └────────┘ └────────┘ │
│                                    │
│ GitHub Enhancements                │
│ ✓ File tree in PR diffs           │
│ ✓ Quick copy file path            │
│ ✓ 1-click review approve          │
│ 🔒 PR analytics dashboard    PRO  │
│ 🔒 Auto-label PRs            PRO  │
│                                    │
│ Saved Snippets (3)                 │
│ ┌─────────────────────────────┐   │
│ │ js │ const handler = asy... │   │
│ │ py │ def process_data(d... │   │
│ │ sql│ SELECT u.name, p.t... │   │
│ └─────────────────────────────┘   │
└────────────────────────────────────┘
```

## 🚀 Installation

### From Chrome Web Store
*(Coming soon)*

### Local Development
```bash
git clone https://github.com/YOUR_USERNAME/devflow-extension.git
cd devflow-extension
```
1. Open `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `devflow-extension/` folder

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘⇧E` (Mac) / `Ctrl+Shift+E` (Windows) | Extract selected code as snippet |

## 🧰 Tools in Detail

### PR Template Generator
Generates Markdown PR descriptions with:
- Type selector (Feature, Bug Fix, Refactor, Docs, Hotfix, Chore)
- Emoji prefix
- Summary section
- Related issue linking (`Closes #123`)
- Change checklist
- Auto-copy to clipboard

### Conventional Commit Builder
Supports all conventional commit types:
```
feat(auth): add user authentication flow

Implemented OAuth2 login with Google provider.
Added session management and token refresh.
```
Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`

### JSON Formatter
- **Pretty print** — 2-space indentation
- **Minify** — Single line
- **Error detection** — Shows parse errors with line info
- **Copy** — One click copy

### Code Snippet Extractor
1. Select code on any webpage
2. Press `⌘⇧E` or right-click → "Save as DevFlow snippet"
3. Auto-detects language (JS, Python, HTML, CSS, Go, Rust, SQL, YAML, Docker...)
4. Saved in extension storage, accessible from popup

### GitHub Enhancements
*Active on github.com and gitlab.com*

- **📋 Copy File Path** — Hover over any file → click 📋 → path copied
- **✅ Quick Approve** — Green "Quick Approve" button on PR review pages
- **📂 File Tree** — Sidebar with file names on `/files` diff pages

## 🏗️ Tech Stack

- **Manifest V3** — Latest Chrome extension API
- **Pure HTML/CSS/JS** — Zero dependencies, zero build step
- **Content Script** — GitHub/GitLab page enhancements
- **Chrome Scripting API** — Code extraction from any page
- **ExtensionPay** — Stripe-based subscriptions

## 📁 Project Structure

```
devflow-extension/
├── manifest.json         # Extension configuration
├── background.js         # Service worker (context menus, shortcuts, ExtPay)
├── content-github.js     # GitHub/GitLab page enhancements
├── content.css           # Content script styles
├── popup.html            # Main popup UI with all tools
├── popup.css             # Dark theme styles
├── popup.js              # Tool logic + panel management
├── ExtPay.js             # ExtensionPay SDK
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## 💰 Monetization

| Plan | Price | Features |
|------|-------|----------|
| Free | €0 | All tools, 10 snippets, GitHub enhancements |
| Pro | €9/month | PR analytics, auto-labels, 100 snippets, team templates |

### Setup ExtensionPay
1. Create an account at [extensionpay.com](https://extensionpay.com/)
2. Register extension ID: `devflow`
3. Set your price (€9/month recommended)

## 🔒 Permissions

| Permission | Why |
|------------|-----|
| `activeTab` | Extract selected text, inject GitHub enhancements |
| `storage` | Save snippets, settings, GitHub preferences |
| `contextMenus` | Right-click "Save as snippet" / "Format JSON" |
| `clipboardWrite` | Copy generated content to clipboard |

## 📊 Target Audience

- **Frontend developers** — PR templates, JSON formatting, snippets
- **Full-stack developers** — Complete toolkit for daily workflow
- **Open source contributors** — Quick PR descriptions, commit messages
- **Tech leads** — Standardize team PR/commit conventions
- **DevOps engineers** — Timestamp conversions, Base64, JSON

## 🗺️ Roadmap

- [ ] Regex tester tool
- [ ] Color picker / converter
- [ ] JWT decoder
- [ ] Diff viewer (compare two texts)
- [ ] GitHub PR review checklists (Pro)
- [ ] Custom PR templates library (Pro)
- [ ] Bitbucket & Azure DevOps support
- [ ] Firefox & Edge ports

## 📄 License

MIT — Free to use, modify, and distribute.

---

**Built by [Guy Boireau](https://github.com/YOUR_USERNAME)** — Solo developer, indie maker.
