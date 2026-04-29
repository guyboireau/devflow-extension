# Audit — devflow-extension

> Date : 2026-04-29
> Auditeur : Jarvis (Claude)
> Périmètre : repo entier (`devflow-extension/`, `accesslens-extension/`, `autotime-tracker-extension/`)

---

## 1. Vue d'ensemble

Ce dépôt contient **trois extensions Chrome Manifest V3** distinctes, sans outil de build ni gestionnaire de packages :

| Extension | Rôle | Stack |
|-----------|------|-------|
| **DevFlow** (racine) | Productivité dev (PR templates, snippets, JSON, Base64, timestamp, GitHub enhancements) | HTML / CSS / JS vanilla |
| **AccessLens** (`accesslens-extension/`) | Audit WCAG 2.1 (alt, contrastes, headings, ARIA, etc.) | HTML / CSS / JS vanilla |
| **AutoTimeTracker** (`autotime-tracker-extension/`) | Suivi passif du temps passé par site web | HTML / CSS / JS vanilla |

- **Zero build step** : pas de `package.json`, pas de bundler, pas de transpilation.
- **Zero tests** : aucun fichier de test, aucun runner.
- **Code dupliqué** : le SDK `ExtPay.js` (~52 Ko) est copié-collé dans deux extensions. Plusieurs helpers (`escapeHtml`, logique de stockage, copie clipboard) sont réécrits à l'identique.

---

## 2. Dépendances

Le projet n'utilise **aucun gestionnaire de packages**. Les seules dépendances sont des fichiers tiers copiés manuellement :

| Fichier | Source | Obsolète / Risque |
|---------|--------|-------------------|
| `ExtPay.js` (×2) | ExtensionPay SDK (Stripe pour extensions) | Version inconnue ; pas de mécanisme de mise à jour automatique. **À surveiller** si des correctifs de sécurité sont publiés. |
| Aucun autre | — | — |

**Recommandation** : introduire un `package.json` (même pour un projet vanilla) afin de :
- versionner `ExtPay.js` via npm ou submodules,
- ajouter des devDeps (ESLint, TypeScript, Vite/Rollup),
- bénéficier de `npm audit`.

---

## 3. Dette technique

### 3.1 TODO / FIXME / HACK

Aucun commentaire `TODO`, `FIXME` ou `HACK` trouvé dans le code métier de l'utilisateur.  
Seuls des `TODO` existent dans `ExtPay.js` (SDK tiers), hors périmètre.

### 3.2 Usage de `any` en TypeScript

**N/A** — le projet est entièrement en JavaScript. Aucun fichier `.ts` ni `tsconfig.json`.  
→ C'est en soi une dette : absence de typage statique, de vérification de nullité, et de refactorings sûrs.

### 3.3 Absence de tests

- **0** fichier de test (`*.test.js`, `*.spec.js`, etc.).
- **0** framework de test configuré.
- Fonctions critiques non couvertes : `detectLanguage()`, `runAudit()` (AccessLens), `flushTime()` (AutoTimeTracker), `formatJson()`, `generatePrTemplate()`, etc.

### 3.4 Fonctions / composants trop longs

| Fichier | Lignes | Problème |
|---------|--------|----------|
| `accesslens-extension/content.js` | ~593 | Monolithe IIFE contenant ~15 règles d'audit, utilitaires de couleur, parsing DOM, scoring. Impossible à tester unitairement. |
| `devflow-extension/popup.js` | ~412 | Mélange UI, gestion d'état, accès `chrome.storage`, logique métier (PR, commit, JSON, Base64, timestamp, snippets). |
| `autotime-tracker-extension/background.js` | ~200 | Gestion du tracking, storage, nettoyage de données, message handler, idle detection — tout dans un seul service worker. |

### 3.5 Duplication de code

- **`escapeHtml`** : réimplémenté dans `popup.js` (DevFlow), `popup.js` (AccessLens), `popup.js` (AutoTimeTracker).
- **Logique de sauvegarde de snippet** : dupliquée entre `background.js` (DevFlow) et `popup.js` (DevFlow) — même structure d'objet, même limite free/pro.
- **`ExtPay.js`** : copié dans `devflow-extension/` et `accesslens-extension/`.
- **Gestion `chrome.storage.local`** : callbacks/get/set répétés sans abstraction (`src/services/` comme exigé dans la stack habituelle est absent).
- **Formatage de date** : partiellement dupliqué entre DevFlow (timestamp converter) et AutoTimeTracker.

### 3.6 Imports non utilisés

N/A en JS vanilla. En revanche :
- `devflow-extension/background.js` utilise `import ExtPay from './ExtPay.js';` (module ES) alors que `popup.html` charge aussi `<script src="ExtPay.js">` en global. Double chargement potentiel.
- `accesslens-extension/service-worker.js` utilise `importScripts("ExtPay.js")` (legacy MV2) au lieu d'un module ES, bien que MV3 supporte les modules.

### 3.7 Mauvaises pratiques de sécurité

| Fichier | Problème | Gravité |
|---------|----------|---------|
| `devflow-extension/manifest.json` | `chrome.scripting.executeScript` est utilisé dans `background.js` **sans la permission `"scripting"`** dans le manifeste. L'API fonctionne sous `activeTab`, mais c'est fragile et non documenté comme suffisant pour les keyboard shortcuts. | Élevée |
| `devflow-extension/content-github.js` | `MutationObserver` sur `document.body` déclenche `injectCopyPathButtons()` **à chaque mutation sans throttle/debounce**. Risque de freeze sur les SPA lourds (GitHub). | Élevée |
| `accesslens-extension/popup.js` | Construction de cartes d'issues via `innerHTML` + interpolation de chaînes. Bien que `escapeHtml` et `escapeAttr` soient utilisés, une erreur d'oubli ou une régression ouvrirait une XSS. | Moyenne |
| `devflow-extension/popup.js` | `escapeHtml` repose sur `div.innerHTML` — préférer `document.createTextNode`. | Faible |
| `devflow-extension/popup.js` | Fonctions Base64 utilisent `unescape()` et `escape()`, **dépréciées** et potentiellement vulnérables à des injections si l'input est mal contrôlé. | Moyenne |
| `devflow-extension/popup.js` | Fallback clipboard utilise `document.execCommand('copy')`, **déprécié**. | Faible |
| `autotime-tracker-extension/popup.js` | Requête externe vers `https://www.google.com/s2/favicons?domain=...` depuis le popup → fuite de la navigation vers Google. | Moyenne |
| `autotime-tracker-extension/background.js` | `chrome.alarms.create('flushTime', { periodInMinutes: 0.1 })` (6 s). Chrome MV3 throttle les alarmes à minimum 1 minute en pratique ; le comportement est indéterminé. | Faible |
| `devflow-extension/content-github.js` | Les sélecteurs DOM (`'.pr-review-tools'`, `'.file-header .file-info a'`) reposent sur des classes non minifiées de GitHub qui peuvent changer sans préavis. | Moyenne |

---

## 4. Améliorations suggérées

### Performance
- **Throttler le `MutationObserver`** de `content-github.js` avec `requestAnimationFrame` ou `debounce` (100–300 ms).
- **Découper `accesslens-extension/content.js`** en checks indépendants et les exécuter via `requestIdleCallback` si disponible, ou en plusieurs `executeScript` parallèles.
- **Éviter les requêtes DOM synchrones massives** dans la boucle de contraste (`getComputedStyle` × 500 éléments).

### Accessibilité
- Ajouter `aria-label` explicites sur les boutons emoji (`📋`, `✕`) dans les popups (lecteurs d'écran).
- Vérifier que les `<html>` des popups ont bien un `lang` cohérent (AccessLens est en français, DevFlow en anglais).
- Remplacer `innerHTML` par des créations DOM programmatiques dans AccessLens pour éviter tout risque d'XSS.

### Typage & Architecture
- **Migrer à TypeScript** avec un build step minimal (Vite ou Rollup) pour bénéficier de la vérification statique, d'autocomplétion, et de la refactorabilité.
- Créer un dossier `src/services/` pour centraliser les appels `chrome.storage`, la logique de snippets, et le copier-coller.
- Extraire les générateurs (PR, commit, JSON) en modules séparés.

### Sécurité
- Ajouter `"scripting"` dans les `permissions` du manifeste DevFlow.
- Remplacer `escape`/`unescape` par `TextEncoder` + `base64` (ou `btoa(Uint8Array)`).
- Remplacer `document.execCommand('copy')` par `navigator.clipboard.writeText()` uniquement.
- Ajouter une CSP (`content_security_policy`) dans tous les manifestes, pas seulement AccessLens.
- Éviter les appels réseau externes non contrôlés (favicons Google) ou les rendre optionnels avec consentement.

### Tests
- Ajouter **Jest** ou **Vitest** pour tester les fonctions pures (`detectLanguage`, `generateCommitMessage`, `runAudit`, `formatTime`, etc.).
- Ajouter des **mocks Chrome APIs** (`jest-webextension-mock` ou similaire) pour tester les background scripts.

---

## 5. Fichiers critiques à refactorer

Les 5 fichiers suivants sont les plus problématiques et doivent être traités en priorité :

| # | Fichier | Pourquoi |
|---|---------|----------|
| 1 | `accesslens-extension/content.js` | Monolithe de ~600 lignes, boucles DOM lourdes, non testable, bloque potentiellement le rendu des pages auditées. |
| 2 | `devflow-extension/popup.js` | God object mélangeant UI, storage, logique métier, event listeners. 412 lignes sans module. |
| 3 | `devflow-extension/content-github.js` | MutationObserver non throttlé, sélecteurs fragiles (GitHub), logique d'injection non réutilisable. |
| 4 | `devflow-extension/background.js` | Permission `"scripting"` manquante, duplication de logique snippet, pas de gestion d'erreur sur `executeScript`. |
| 5 | `autotime-tracker-extension/background.js` | Service worker monolithique avec logique de tracking sensible ; risque de race condition sur `flushTime` + stockage ; alarmes mal configurées. |

---

## Résumé exécutif

- **Projet vanilla JS** sans build, sans tests, sans TypeScript.
- **Dette principale** : duplication de code, monolithes non testables, manque de permissions dans le manifeste DevFlow, `MutationObserver` sauvage sur GitHub.
- **Priorité immédiate** : ajouter `"scripting"` au manifeste DevFlow, throttler le MutationObserver, puis introduire un build step (Vite + TS) pour structurer le code avant que la dette ne s'aggrave.
