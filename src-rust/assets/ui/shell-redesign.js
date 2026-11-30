// ============================================================================
// PDFpori — Unified Redesigned UI Shell (Steps 3 & 4)
// ----------------------------------------------------------------------------
// Zero-regression visual & usability layer over the existing React/PDF engine.
// Features:
//  - Theme engine (Dark, Light, High Contrast, Follow Windows) + Accent + Scale
//  - Categorized searchable Settings dialog (8 categories)
//  - Command Palette (Ctrl+K) & Keyboard Shortcuts Cheat Sheet (Ctrl+/ or F1)
//  - Optional Bottom Status Bar (page size, zoom, file size, OCR, save, perf)
//  - Smooth Bottom Page Indicator Pill & Fading Zoom Pill
//  - Tab Bar Overflow Scroll Arrows & "All Tabs" Dropdown
//  - Customizable Main Toolbar (show/hide/reorder groups) & Compact Mode
//  - Resizable Left Sidebar (drag handle) & Search Rail Button
//  - Right Sidebar Live Style Preview & Comments Filter/Sort/Reply/Resolve
//  - Enhanced Home Screen (Search, Quick Action Cards, Grid/List Toggle)
//  - Enhanced Tools Hub (Search, Category Filter, Pinned Favorites Row)
//  - First-Run 3-Step Skippable Onboarding Tour & First-Use Tooltips
//  - Localization (English & Bangla) + Plain-Language Error Messages
// ============================================================================

import { mountIconSprite, iconHtml } from "./icons.js";
import { t, setLanguage, getLanguage, friendlyError } from "./strings.js";
import {
  createButton,
  createSegmentedControl,
  createSelect,
  createSwitch,
  createSlider,
  createBadge,
  createBanner,
  openDialog,
  openMenuWithShortcuts,
} from "./components.js";

const STORAGE = {
  theme: "pdfpori_theme_cache",
  accent: "pdfpori_accent_cache",
  scale: "pdfpori_scale_cache",
  compact: "pdfpori_compact_cache",
  lang: "pdfpori_lang",
  leftWidth: "pdfpori_left_sidebar_w",
  homeView: "pdfpori_home_view_mode",
  firstUseTips: "pdfpori_seen_tips",
  commentMeta: "pdfpori_comment_meta_v1",
};

const TOOL_CATALOG = [
  { id: "edit", name: "Edit PDF", category: "Edit", icon: "edit", desc: "Add text, images, shapes, and modify page content." },
  { id: "comment", name: "Comment & Annotate", category: "View & Annotate", icon: "highlighter", desc: "Highlight, underline, draw, stamp, and add notes." },
  { id: "fill-sign", name: "Fill & Sign", category: "Forms", icon: "form", desc: "Fill forms, place signatures, initials, and dates." },
  { id: "organize", name: "Organize Pages", category: "Organize", icon: "layers", desc: "Reorder, rotate, duplicate, insert, or delete pages." },
  { id: "combine", name: "Combine Files", category: "Organize", icon: "combine", desc: "Merge multiple PDF documents into one file." },
  { id: "split", name: "Split PDF", category: "Organize", icon: "scissors", desc: "Split by page range or extract specific pages." },
  { id: "header-footer", name: "Header, Footer & Page Numbers", category: "Edit", icon: "type", desc: "Add custom headers, footers, and automatic numbering." },
  { id: "watermark", name: "Watermark Pages", category: "Protect", icon: "stamp", desc: "Add diagonal or centered text watermarks across pages." },
  { id: "crop", name: "Crop Pages", category: "Organize", icon: "crop", desc: "Trim page margins across your document." },
  { id: "export", name: "Export PDF", category: "Convert & Export", icon: "download", desc: "Export pages to high-res PNG images or plain text." },
  { id: "compress", name: "Compress PDF", category: "Convert & Export", icon: "minimize-2", desc: "Reduce file size and optimize PDF streams offline." },
  { id: "protect", name: "Protect & Security", category: "Protect", icon: "shield", desc: "Add security watermarks and protect documents." },
  { id: "redact", name: "Redact Content", category: "Protect", icon: "eye", desc: "Permanently black out sensitive text and images." },
  { id: "ocr", name: "Recognize Text (OCR)", category: "OCR", icon: "scan-text", desc: "Make scanned pages searchable and selectable offline." },
];

const SHORTCUTS_DATA = [
  { group: "File & Tabs", items: [
    ["Open PDF file(s)", "Ctrl+O"],
    ["Save changes", "Ctrl+S"],
    ["Save as new file", "Ctrl+Shift+S"],
    ["Print document", "Ctrl+P"],
    ["Close current tab", "Ctrl+W"],
    ["Next / Previous tab", "Ctrl+Tab / Ctrl+Shift+Tab"],
  ]},
  { group: "Navigation & View", items: [
    ["Find in document", "Ctrl+F"],
    ["Zoom in / Zoom out", "Ctrl++ / Ctrl+-"],
    ["Actual size (100%)", "Ctrl+0"],
    ["Previous / Next page", "PgUp / PgDn"],
    ["Full screen mode", "F11"],
    ["Toggle compact toolbar", "Ctrl+\\"],
  ]},
  { group: "Editing & Annotations", items: [
    ["Undo last action", "Ctrl+Z"],
    ["Redo action", "Ctrl+Y"],
    ["Copy selected text", "Ctrl+C"],
    ["Hand pan tool (hold)", "Space"],
    ["Rotate page +90°", "Ctrl+Shift+R"],
  ]},
  { group: "Productivity", items: [
    ["Open Command Palette", "Ctrl+K"],
    ["Keyboard shortcuts guide", "Ctrl+/ or F1"],
    ["Open Settings", "Ctrl+,"],
    ["Dismiss dialog or menu", "Esc"],
  ]},
];

const MENU_ICON_MAP = {
  "open pdf": "folder-open",
  "close tab": "x",
  "save as": "save",
  "save": "save",
  "export": "download",
  "print": "printer",
  "exit": "x",
  "undo": "undo",
  "redo": "redo",
  "find": "search",
  "edit pdf": "edit",
  "add image": "plus",
  "fill & sign": "form",
  "organize": "layers",
  "header": "type",
  "watermark": "stamp",
  "crop": "crop",
  "split": "scissors",
  "preferences": "settings",
  "settings": "settings",
  "zoom in": "plus",
  "zoom out": "minus",
  "actual size": "monitor",
  "fit to width": "sliders",
  "fit to page": "monitor",
  "rotate": "rotate-cw",
  "recognize text": "scan-text",
  "combine": "combine",
  "compress": "minimize-2",
  "help": "help",
  "guide": "help",
  "privacy": "shield",
  "update": "download",
  "about": "info",
};

const systemColorMq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
const forcedColorsMq = window.matchMedia ? window.matchMedia("(forced-colors: active)") : null;

let currentAppearance = {
  theme: "system",
  accentColor: "blue",
  uiScale: 100,
  compactMode: true,
  showStatusBar: true,
  language: "en",
  reduceAnimations: false,
  debugPerfHud: false,
  onboardingCompleted: false,
  pinnedTools: ["edit", "comment", "combine", "ocr"],
  toolbarConfig: null,
};

let lastOcrInfo = { filePath: null, page: 1, isScanned: false, ocrAvailable: true };
let lastKnownZoom = null;
let zoomPillTimer = null;
let lastStatusSig = "";
let isEnhancingDom = false;
let fpsEstimate = 60;
let fpsFrames = 0;
let fpsLastTime = performance.now();
let perfLoopRunning = false;

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getQt() {
  return window.qt && typeof window.qt.getState === "function" ? window.qt : null;
}

function getActiveTab() {
  const qt = getQt();
  if (!qt) return null;
  const st = qt.getState();
  return (st.openTabs || []).find((tb) => tb.id === st.activeTabId) || null;
}

function resolveEffectiveTheme(rawTheme) {
  if (rawTheme === "system") {
    if (forcedColorsMq && forcedColorsMq.matches) return "high-contrast";
    if (systemColorMq && systemColorMq.matches) return "light";
    return "dark";
  }
  if (rawTheme === "light" || rawTheme === "high-contrast") return rawTheme;
  return "dark";
}

export function applyAppearance(settingsPatch = {}) {
  currentAppearance = { ...currentAppearance, ...(settingsPatch || {}) };
  const rawTheme = currentAppearance.theme || "system";
  const resolved = resolveEffectiveTheme(rawTheme);
  const accent = currentAppearance.accentColor || "blue";
  const scale = [90, 100, 110, 125].includes(Number(currentAppearance.uiScale)) ? Number(currentAppearance.uiScale) : 100;
  const compact = currentAppearance.compactMode !== false;
  const lang = currentAppearance.language === "bn" ? "bn" : "en";
  const reduceAnim = !!currentAppearance.reduceAnimations;

  const html = document.documentElement;
  html.setAttribute("data-theme", resolved);
  html.setAttribute("data-accent", accent);
  html.setAttribute("data-ui-scale", String(scale));
  html.setAttribute("data-compact", compact ? "true" : "false");
  html.setAttribute("data-reduce-motion", reduceAnim ? "true" : "false");
  setLanguage(lang);

  if (document.body) {
    document.body.classList.toggle("theme-light", resolved === "light");
    document.body.classList.toggle("theme-high-contrast", resolved === "high-contrast");
    document.body.classList.toggle("reduce-animations", reduceAnim);
  }

  try {
    localStorage.setItem(STORAGE.theme, rawTheme);
    localStorage.setItem(STORAGE.accent, accent);
    localStorage.setItem(STORAGE.scale, String(scale));
    localStorage.setItem(STORAGE.compact, compact ? "true" : "false");
    localStorage.setItem(STORAGE.lang, lang);
  } catch {}

  try {
    if (window.electronAPI && typeof window.electronAPI.setWindowTheme === "function") {
      window.electronAPI.setWindowTheme(resolved !== "light");
    }
  } catch {}

  try {
    if (window.__pdfporiMotion && window.__pdfporiMotion.setReducedMotion) {
      window.__pdfporiMotion.setReducedMotion(reduceAnim);
    }
  } catch {}

  updateStatusBar();
  applyToolbarConfig();
  maybeStartPerfLoop();
}

async function persistSettings(partial) {
  const qt = getQt();
  const prev = (qt && qt.getState().settings) || {};
  const merged = { ...prev, ...partial };
  applyAppearance(merged);
  if (qt) {
    qt.getState().setSettings(merged);
  }
  try {
    if (window.electronAPI && window.electronAPI.updateSettings) {
      const saved = await window.electronAPI.updateSettings(partial);
      if (saved && typeof saved === "object" && qt) {
        qt.getState().setSettings(saved);
        applyAppearance(saved);
      }
    }
  } catch {}
}

// ============================================================================
// STATUS BAR (Step 3m) & DOCUMENT PILLS (Step 3f)
// ============================================================================
function formatBytes(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function formatRelativeTime(ts) {
  const diff = Date.now() - Number(ts || 0);
  if (!Number.isFinite(diff) || diff < 0) return "";
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

function detectPageSizeLabel() {
  const host = document.querySelector(".pf-page-host");
  if (!host) return "";
  const w = parseFloat(host.getAttribute("data-page-w") || host.style.width || "0");
  const h = parseFloat(host.getAttribute("data-page-h") || host.style.height || "0");
  if (w > 100 && h > 100) {
    const ratio = w / h;
    if (Math.abs(ratio - 612 / 792) < 0.03) return "Letter (8.5 × 11 in)";
    if (Math.abs(ratio - 595 / 842) < 0.03) return "A4 (210 × 297 mm)";
    if (Math.abs(ratio - 612 / 1008) < 0.03) return "Legal (8.5 × 14 in)";
    return `${Math.round(w)} × ${Math.round(h)} px`;
  }
  return "Standard PDF";
}

function ensureStatusBarAndPills() {
  mountIconSprite();
  const root = document.getElementById("root");
  if (!root) return;
  const shell = root.firstElementChild;
  if (!shell) return;

  // Ensure any removed bottom page pill does not linger
  const oldPill = document.getElementById("pf-page-pill");
  if (oldPill) oldPill.remove();

  if (!document.getElementById("pf-status-bar")) {
    const bar = document.createElement("footer");
    bar.id = "pf-status-bar";
    bar.setAttribute("role", "status");
    bar.setAttribute("aria-label", "Document status bar");
    bar.innerHTML = `
      <div class="pf-status-group" data-pf-sb-left></div>
      <div class="pf-status-group" data-pf-sb-right></div>
    `;
    shell.appendChild(bar);
  }

  if (!document.getElementById("pf-zoom-pill")) {
    const zp = document.createElement("div");
    zp.id = "pf-zoom-pill";
    zp.setAttribute("aria-live", "polite");
    document.body.appendChild(zp);
  }
}

function maybeStartPerfLoop() {
  if (!currentAppearance.debugPerfHud || perfLoopRunning) return;
  perfLoopRunning = true;
  const tick = (now) => {
    if (!currentAppearance.debugPerfHud) {
      perfLoopRunning = false;
      return;
    }
    fpsFrames++;
    if (now - fpsLastTime >= 900) {
      fpsEstimate = Math.min(144, Math.round((fpsFrames * 1000) / (now - fpsLastTime)));
      fpsFrames = 0;
      fpsLastTime = now;
      const perfEl = document.querySelector("[data-pf-sb-perf]");
      if (perfEl) {
        const mem = performance && performance.memory ? `${Math.round(performance.memory.usedJSHeapSize / 1048576)} MB` : "";
        perfEl.textContent = `${fpsEstimate} FPS${mem ? ` • ${mem}` : ""}`;
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function updateStatusBar() {
  ensureStatusBarAndPills();
  const bar = document.getElementById("pf-status-bar");
  const zoomPill = document.getElementById("pf-zoom-pill");
  if (!bar) return;

  const qt = getQt();
  const st = qt ? qt.getState() : null;
  const tab = getActiveTab();
  const isFs = !!(st && st.isFullScreen);

  bar.hidden = isFs || currentAppearance.showStatusBar === false;

  const left = bar.querySelector("[data-pf-sb-left]");
  const right = bar.querySelector("[data-pf-sb-right]");
  if (!left || !right) return;

  if (tab) {
    const rec = (st.recentFiles || []).find((r) => r.path && tab.filePath && r.path.toLowerCase() === tab.filePath.toLowerCase());
    const sizeStr = formatBytes(tab.fileSize || (rec && rec.size));
    const zoomPct = Math.round(Number(tab.zoom) || 100);
    const pageStr = detectPageSizeLabel();
    const curPg = Math.max(1, Number(tab.currentPage) || 1);
    const totPg = Math.max(curPg, Number(tab.totalPages) || 1);

    // Zoom fading pill trigger
    if (lastKnownZoom !== null && lastKnownZoom !== zoomPct && zoomPill) {
      zoomPill.textContent = `${zoomPct}%`;
      zoomPill.classList.add("is-visible");
      if (zoomPillTimer) clearTimeout(zoomPillTimer);
      zoomPillTimer = setTimeout(() => zoomPill.classList.remove("is-visible"), 1050);
    }
    lastKnownZoom = zoomPct;

    const scanned = !!(lastOcrInfo.filePath && tab.filePath && lastOcrInfo.filePath.toLowerCase() === tab.filePath.toLowerCase() && lastOcrInfo.isScanned);
    const effTheme = resolveEffectiveTheme(currentAppearance.theme);
    const sig = `doc|${tab.id}|${curPg}|${totPg}|${zoomPct}|${sizeStr}|${pageStr}|${scanned}|${!!tab.isDirty}|${effTheme}|${!!currentAppearance.debugPerfHud}|${getLanguage()}`;
    if (sig === lastStatusSig) return;
    lastStatusSig = sig;

    left.innerHTML = `
      <span class="pf-status-item">${iconHtml("file-pdf", 14)}<span>${esc(pageStr)}</span></span>
      <span class="pf-status-sep"></span>
      <button type="button" class="pf-status-item" data-pf-sb-zoom data-pdfpori-tip="Reset zoom to 100% (Ctrl+0)">${zoomPct}%</button>
      ${sizeStr ? `<span class="pf-status-sep"></span><span class="pf-status-item">${esc(sizeStr)}</span>` : ""}
    `;
    right.innerHTML = `
      <button type="button" class="pf-status-item" data-pf-sb-ocr data-pdfpori-tip="Recognize Text (OCR)">
        ${iconHtml("scan-text", 14)}
        <span style="color:${scanned ? "var(--warning-text)" : "var(--text-secondary)"}">${esc(scanned ? t("statusOcrScanned") : t("statusOcrReady"))}</span>
      </button>
      <span class="pf-status-sep"></span>
      <button type="button" class="pf-status-item" data-pf-sb-save data-pdfpori-tip="Save document (Ctrl+S)">
        <span class="pf-status-dot ${tab.isDirty ? "dirty" : "saved"}"></span>
        <span>${esc(tab.isDirty ? t("statusUnsaved") : t("statusSaved"))}</span>
      </button>
      ${currentAppearance.debugPerfHud ? `<span class="pf-status-sep"></span><span class="pf-status-item" data-pf-sb-perf>${fpsEstimate} FPS</span>` : ""}
      <span class="pf-status-sep"></span>
      <button type="button" class="pf-status-item" data-pf-sb-cmd data-pdfpori-tip="Command palette (Ctrl+K)">${iconHtml("command", 14)}<span>Ctrl+K</span></button>
      <button type="button" class="pf-status-item" data-pf-sb-theme data-pdfpori-tip="Switch theme">${iconHtml(effTheme === "light" ? "sun" : effTheme === "high-contrast" ? "contrast" : "moon", 14)}</button>
    `;

    const zBtn = left.querySelector("[data-pf-sb-zoom]");
    if (zBtn) zBtn.onclick = () => qt && qt.getState().triggerAction("actualSize");
    const ocrBtn = right.querySelector("[data-pf-sb-ocr]");
    if (ocrBtn) ocrBtn.onclick = () => window.__pdfporiOcrUI && window.__pdfporiOcrUI.openRecognizeTextDialog({ filePath: tab.filePath, currentPage: curPg, totalPages: totPg });
    const saveBtn = right.querySelector("[data-pf-sb-save]");
    if (saveBtn) saveBtn.onclick = () => qt && qt.getState().triggerAction("save");
  } else {
    lastKnownZoom = null;
    const effTheme = resolveEffectiveTheme(currentAppearance.theme);
    const sig = `idle|${effTheme}|${!!currentAppearance.debugPerfHud}|${getLanguage()}`;
    if (sig === lastStatusSig) return;
    lastStatusSig = sig;

    left.innerHTML = `<span class="pf-status-item">${iconHtml("shield", 14)}<span>100% Offline • PDFpori v1.4.0</span></span>`;
    right.innerHTML = `
      ${currentAppearance.debugPerfHud ? `<span class="pf-status-item" data-pf-sb-perf>${fpsEstimate} FPS</span><span class="pf-status-sep"></span>` : ""}
      <button type="button" class="pf-status-item" data-pf-sb-cmd data-pdfpori-tip="Command palette (Ctrl+K)">${iconHtml("command", 14)}<span>Ctrl+K</span></button>
      <button type="button" class="pf-status-item" data-pf-sb-shortcuts data-pdfpori-tip="Keyboard shortcuts (Ctrl+/)">${iconHtml("keyboard", 14)}</button>
      <button type="button" class="pf-status-item" data-pf-sb-theme data-pdfpori-tip="Switch theme">${iconHtml(effTheme === "light" ? "sun" : effTheme === "high-contrast" ? "contrast" : "moon", 14)}</button>
    `;
    const scBtn = right.querySelector("[data-pf-sb-shortcuts]");
    if (scBtn) scBtn.onclick = () => openShortcutsDialog();
  }

  const cmdBtn = right.querySelector("[data-pf-sb-cmd]");
  if (cmdBtn) cmdBtn.onclick = () => openCommandPalette();
  const thBtn = right.querySelector("[data-pf-sb-theme]");
  if (thBtn) {
    thBtn.onclick = () => {
      const order = ["system", "dark", "light", "high-contrast"];
      const next = order[(order.indexOf(currentAppearance.theme || "system") + 1) % order.length];
      persistSettings({ theme: next });
      const labelMap = { dark: "Dark", light: "Light", "high-contrast": "High contrast", system: "Follow Windows" };
      qt && qt.getState().showToast(`Theme: ${labelMap[next]}`, "info");
    };
  }
}

function openGoToPageDialog() {
  const tab = getActiveTab();
  if (!tab) return;
  const total = Math.max(1, Number(tab.totalPages) || 1);
  const wrap = document.createElement("div");
  wrap.className = "pf-field-wrap";
  wrap.innerHTML = `<label class="pf-label" for="pf-goto-inp">Enter page number (1 – ${total})</label>`;
  const inp = document.createElement("input");
  inp.id = "pf-goto-inp";
  inp.type = "number";
  inp.min = "1";
  inp.max = String(total);
  inp.value = String(tab.currentPage || 1);
  inp.className = "pf-input";
  inp.setAttribute("autofocus", "");
  const err = document.createElement("div");
  err.className = "pf-field-error";
  wrap.append(inp, err);

  const dlg = openDialog({
    id: "pf-goto-page-dlg",
    title: "Go to page",
    description: "Jump straight to any page in the current document.",
    icon: "file-pdf",
    width: "380px",
    body: wrap,
    footerButtons: [
      { label: t("cancel"), variant: "secondary", onClick: (d) => d.close() },
      { label: "Go", variant: "primary", onClick: (d) => submit(d) },
    ],
  });

  function submit(d) {
    const n = parseInt(inp.value, 10);
    if (!Number.isInteger(n) || n < 1 || n > total) {
      err.textContent = `Enter a page number between 1 and ${total}.`;
      return;
    }
    const qt = getQt();
    qt && qt.getState().triggerAction("goToPage", n);
    // Fallback: update toolbar page input if present
    const tbInp = document.querySelector('.bg-toolbar input[type="text"], .bg-toolbar input[type="number"]');
    if (tbInp) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(tbInp, String(n));
      tbInp.dispatchEvent(new Event("input", { bubbles: true }));
      tbInp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    }
    d.close();
  }
  inp.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") { ev.preventDefault(); submit(dlg); }
  });
}

// ============================================================================
// CATEGORIZED & SEARCHABLE SETTINGS DIALOG (Step 3n)
// ============================================================================
export function openSettingsDialog(initialCategory = "appearance") {
  const qt = getQt();
  const s = { ...currentAppearance, ...((qt && qt.getState().settings) || {}) };
  let draft = {
    defaultZoom: s.defaultZoom ?? 0,
    theme: s.theme || "system",
    accentColor: s.accentColor || "blue",
    uiScale: s.uiScale || 100,
    compactMode: s.compactMode !== false,
    showStatusBar: s.showStatusBar !== false,
    language: s.language || "en",
    rememberLastPage: s.rememberLastPage !== false,
    enableAutosave: s.enableAutosave !== false,
    autoCheckUpdates: s.autoCheckUpdates !== false,
    autoInstallUpdates: !!s.autoInstallUpdates,
    reduceAnimations: !!s.reduceAnimations,
    memoryBudgetMb: s.memoryBudgetMb || 300,
    maxActiveDocs: s.maxActiveDocs || 2,
    renderQuality: s.renderQuality || "standard",
    reduceMemoryUsage: !!s.reduceMemoryUsage,
    showScannedPageAlert: s.showScannedPageAlert !== false,
    diskCacheLimitMb: s.diskCacheLimitMb || 500,
    debugPerfHud: !!s.debugPerfHud,
  };
  let activeCat = initialCategory;
  let searchQ = "";
  let diskStats = null;

  const CATEGORIES = [
    { id: "general", label: t("catGeneral"), icon: "settings" },
    { id: "appearance", label: t("catAppearance"), icon: "sun" },
    { id: "display", label: t("catDisplay"), icon: "monitor" },
    { id: "performance", label: t("catPerformance"), icon: "cpu" },
    { id: "shortcuts", label: t("catShortcuts"), icon: "keyboard" },
    { id: "language", label: t("catLanguage"), icon: "globe" },
    { id: "ocr", label: t("catOcr"), icon: "scan-text" },
    { id: "privacy", label: t("catPrivacy"), icon: "shield" },
  ];

  const container = document.createElement("div");
  container.style.cssText = "display:flex;flex-direction:column;height:100%;";

  const topSearch = document.createElement("div");
  topSearch.style.cssText = "padding:10px 16px;border-bottom:1px solid var(--border-subtle);background:var(--bg-surface-1);";
  const searchWrap = document.createElement("div");
  searchWrap.className = "pf-home-search";
  searchWrap.style.width = "100%";
  searchWrap.innerHTML = iconHtml("search", 16);
  const searchInp = document.createElement("input");
  searchInp.type = "search";
  searchInp.className = "pf-input";
  searchInp.placeholder = t("searchSettings");
  searchWrap.appendChild(searchInp);
  topSearch.appendChild(searchWrap);

  const shell = document.createElement("div");
  shell.className = "pf-settings-shell";
  const nav = document.createElement("nav");
  nav.className = "pf-settings-nav";
  nav.setAttribute("aria-label", "Settings categories");
  const content = document.createElement("div");
  content.className = "pf-settings-content";
  shell.append(nav, content);
  container.append(topSearch, shell);

  const livePreview = (patch) => {
    draft = { ...draft, ...patch };
    applyAppearance(draft);
  };

  function makeGroup(title, desc = "") {
    const card = document.createElement("div");
    card.className = "pf-settings-card";
    const h = document.createElement("h3");
    h.className = "pf-settings-section-title";
    h.textContent = title;
    card.appendChild(h);
    if (desc) {
      const p = document.createElement("div");
      p.className = "pf-field-hint";
      p.textContent = desc;
      card.appendChild(p);
    }
    return card;
  }

  function renderNav() {
    nav.innerHTML = "";
    for (const c of CATEGORIES) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `pf-settings-nav-item${!searchQ && activeCat === c.id ? " is-active" : ""}`;
      b.innerHTML = `${iconHtml(c.icon, 16)}<span>${esc(c.label)}</span>`;
      b.onclick = () => {
        activeCat = c.id;
        searchQ = "";
        searchInp.value = "";
        renderNav();
        renderContent();
      };
      nav.appendChild(b);
    }
  }

  function matches(keywords) {
    if (!searchQ) return true;
    return keywords.toLowerCase().includes(searchQ);
  }

  function renderContent() {
    content.innerHTML = "";
    const showAll = !!searchQ;

    // ── GENERAL ──
    if ((showAll || activeCat === "general") && matches("general zoom remember autosave updates tour onboarding")) {
      const card = makeGroup("General behavior", "Configure how PDFpori opens documents and saves your workspace.");
      const zoomRow = document.createElement("div");
      zoomRow.className = "pf-field-wrap";
      zoomRow.innerHTML = `<label class="pf-label">Default document zoom</label><div class="pf-field-hint">Choose how pages scale when opening a PDF for the first time.</div>`;
      zoomRow.appendChild(createSelect({
        value: String(draft.defaultZoom),
        options: [
          { value: "0", label: "Auto fit to window (Recommended)" },
          { value: "75", label: "75%" },
          { value: "100", label: "100% (Actual size)" },
          { value: "125", label: "125%" },
          { value: "150", label: "150%" },
        ],
        onChange: (v) => { draft.defaultZoom = Number(v) || 0; },
      }));
      card.appendChild(zoomRow);
      card.appendChild(createSwitch({
        checked: draft.rememberLastPage,
        label: "Remember last viewed page & zoom",
        description: "Reopen PDFs at the exact page, zoom level, and rotation where you left off.",
        onChange: (v) => { draft.rememberLastPage = v; },
      }));
      card.appendChild(createSwitch({
        checked: draft.enableAutosave,
        label: "Enable offline state persistence",
        description: "Keep recent files, session tabs, and annotations locally in %APPDATA%.",
        onChange: (v) => { draft.enableAutosave = v; },
      }));
      card.appendChild(createSwitch({
        checked: draft.autoCheckUpdates,
        label: "Check for updates on startup",
        description: "Notify when a newer signed PDFpori release is available.",
        onChange: (v) => { draft.autoCheckUpdates = v; },
      }));
      const actionsRow = document.createElement("div");
      actionsRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;padding-top:4px;";
      actionsRow.append(
        createButton({ label: "Check for updates", variant: "secondary", size: "sm", icon: "download", onClick: () => { dlg.close(); qt && qt.getState().setShowUpdateModal(true); } }),
        createButton({ label: "Replay quick tour", variant: "ghost", size: "sm", icon: "sparkles", onClick: () => { dlg.close(); openOnboardingTour(true); } })
      );
      card.appendChild(actionsRow);
      content.appendChild(card);
    }

    // ── APPEARANCE ──
    if ((showAll || activeCat === "appearance") && matches("appearance theme dark light high contrast windows accent blue size scale compact animations toolbar status bar")) {
      const card = makeGroup("Theme & Accent", t("themeDesc"));
      card.appendChild(createSegmentedControl({
        ariaLabel: t("themeLabel"),
        value: draft.theme,
        options: [
          { value: "dark", label: t("themeDark"), icon: "moon" },
          { value: "light", label: t("themeLight"), icon: "sun" },
          { value: "high-contrast", label: t("themeHighContrast"), icon: "contrast" },
          { value: "system", label: t("themeSystem"), icon: "monitor" },
        ],
        onChange: (v) => livePreview({ theme: v }),
      }));

      const accLbl = document.createElement("div");
      accLbl.className = "pf-field-wrap";
      accLbl.innerHTML = `<span class="pf-label">${esc(t("accentLabel"))}</span><span class="pf-field-hint">${esc(t("accentDesc"))}</span>`;
      const accGrid = document.createElement("div");
      accGrid.className = "pf-accent-grid";
      const accents = [
        { id: "blue", label: "Calm Blue", hex: "#2563eb" },
        { id: "indigo", label: "Indigo", hex: "#4f46e5" },
        { id: "teal", label: "Teal", hex: "#0f766e" },
        { id: "emerald", label: "Emerald", hex: "#15803d" },
        { id: "slate", label: "Slate", hex: "#475569" },
      ];
      for (const a of accents) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `pf-accent-chip${draft.accentColor === a.id ? " is-active" : ""}`;
        chip.innerHTML = `<span class="pf-accent-swatch" style="background:${a.hex}"></span><span>${a.label}</span>`;
        chip.onclick = () => {
          livePreview({ accentColor: a.id });
          renderContent();
        };
        accGrid.appendChild(chip);
      }
      accLbl.appendChild(accGrid);
      card.appendChild(accLbl);

      const scaleBox = document.createElement("div");
      scaleBox.className = "pf-field-wrap";
      scaleBox.innerHTML = `<span class="pf-label">${esc(t("uiScaleLabel"))}</span><span class="pf-field-hint">${esc(t("uiScaleDesc"))}</span>`;
      scaleBox.appendChild(createSegmentedControl({
        ariaLabel: t("uiScaleLabel"),
        value: String(draft.uiScale),
        options: [
          { value: "90", label: "90%" },
          { value: "100", label: "100%" },
          { value: "110", label: "110%" },
          { value: "125", label: "125%" },
        ],
        onChange: (v) => livePreview({ uiScale: Number(v) }),
      }));
      card.appendChild(scaleBox);

      card.appendChild(createSwitch({
        checked: draft.compactMode,
        label: t("compactMode"),
        description: t("compactDesc"),
        onChange: (v) => livePreview({ compactMode: v }),
      }));
      card.appendChild(createSwitch({
        checked: draft.reduceAnimations,
        label: t("reduceAnimLabel"),
        description: t("reduceAnimDesc"),
        onChange: (v) => livePreview({ reduceAnimations: v }),
      }));
      card.appendChild(createSwitch({
        checked: draft.showStatusBar,
        label: t("statusBarToggle"),
        description: "Display page dimensions, zoom, file size, OCR status, and save state at the bottom.",
        onChange: (v) => livePreview({ showStatusBar: v }),
      }));

      const tbBtn = createButton({
        label: t("customizeToolbar"),
        variant: "secondary",
        size: "sm",
        icon: "sliders",
        onClick: () => openToolbarCustomizer(),
      });
      card.appendChild(tbBtn);
      content.appendChild(card);
    }

    // ── DISPLAY ──
    if ((showAll || activeCat === "display") && matches("display page color mode reading night sepia status")) {
      const card = makeGroup("Document Display", "Adjust page reading tint without modifying the underlying PDF.");
      const curMode = (qt && qt.getState().pageColorMode) || "normal";
      card.appendChild(createSegmentedControl({
        ariaLabel: "Page tint mode",
        value: curMode,
        options: [
          { value: "normal", label: "Original White" },
          { value: "sepia", label: "Warm Sepia" },
          { value: "night", label: "Night Invert" },
        ],
        onChange: (v) => qt && qt.getState().setPageColorMode(v),
      }));
      content.appendChild(card);
    }

    // ── PERFORMANCE ──
    if ((showAll || activeCat === "performance") && matches("performance memory ram cache dpi render quality fps debug large pdf")) {
      const card = makeGroup("Performance & Memory", "Tune rendering quality and cache budgets for large 300+ MB PDFs.");
      const rqWrap = document.createElement("div");
      rqWrap.className = "pf-field-wrap";
      rqWrap.innerHTML = `<span class="pf-label">Render quality</span><span class="pf-field-hint">Standard stays 60 FPS with low RAM; High DPI renders sharper text at higher memory use.</span>`;
      rqWrap.appendChild(createSegmentedControl({
        ariaLabel: "Render quality",
        value: draft.renderQuality,
        options: [
          { value: "standard", label: "Standard (60 FPS)" },
          { value: "high", label: "High DPI (Crisp)" },
        ],
        onChange: (v) => { draft.renderQuality = v; },
      }));
      card.appendChild(rqWrap);

      const memWrap = document.createElement("div");
      memWrap.className = "pf-field-wrap";
      memWrap.innerHTML = `<span class="pf-label">Page render memory budget</span>`;
      memWrap.appendChild(createSlider({
        value: draft.memoryBudgetMb,
        min: 100,
        max: 1024,
        step: 50,
        suffix: " MB",
        onChange: (v) => { draft.memoryBudgetMb = v; },
      }));
      card.appendChild(memWrap);

      card.appendChild(createSwitch({
        checked: draft.reduceMemoryUsage,
        label: "Reduce memory usage",
        description: "Suspend background tabs faster and keep fewer decoded pages in memory.",
        onChange: (v) => { draft.reduceMemoryUsage = v; },
      }));
      card.appendChild(createSwitch({
        checked: draft.debugPerfHud,
        label: "Show performance indicator in status bar",
        description: "Display live FPS and heap usage in the status bar for diagnostics.",
        onChange: (v) => livePreview({ debugPerfHud: v }),
      }));

      const cacheRow = document.createElement("div");
      cacheRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:6px;border-top:1px solid var(--border-subtle);";
      const cacheInfo = document.createElement("div");
      cacheInfo.innerHTML = `<div class="pf-switch-label">Disk render &amp; search cache</div><div class="pf-switch-desc" data-pf-disk-info>${diskStats ? `${diskStats.totalMb} MB used (${diskStats.renderFiles} pages)` : "Stored locally in %LOCALAPPDATA%\\PDFpori\\cache"}</div>`;
      const clearBtn = createButton({
        label: "Clear cache",
        variant: "secondary",
        size: "sm",
        onClick: async () => {
          clearBtn.disabled = true;
          try {
            if (window.electronAPI && window.electronAPI.clearDiskCache) {
              diskStats = await window.electronAPI.clearDiskCache();
              const elInfo = card.querySelector("[data-pf-disk-info]");
              if (elInfo && diskStats) elInfo.textContent = `${diskStats.totalMb} MB used (${diskStats.renderFiles} pages)`;
              qt && qt.getState().showToast("Cleared disk cache", "success");
            }
          } finally { clearBtn.disabled = false; }
        },
      });
      cacheRow.append(cacheInfo, clearBtn);
      card.appendChild(cacheRow);
      content.appendChild(card);
    }

    // ── SHORTCUTS ──
    if ((showAll || activeCat === "shortcuts") && matches("shortcuts keyboard hotkeys ctrl command palette")) {
      const card = makeGroup("Keyboard Shortcuts", "Full keyboard navigation with visible shortcuts across menus and tools.");
      const list = document.createElement("div");
      list.style.cssText = "display:grid;gap:6px;";
      for (const [lbl, key] of [
        ["Command Palette", "Ctrl+K"],
        ["Shortcuts Guide", "Ctrl+/ or F1"],
        ["Open File", "Ctrl+O"],
        ["Save Document", "Ctrl+S"],
        ["Find Text", "Ctrl+F"],
        ["Print Document", "Ctrl+P"],
        ["Settings", "Ctrl+,"],
      ]) {
        const r = document.createElement("div");
        r.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border-radius:4px;background:var(--bg-surface-2);font-size:var(--text-sm);";
        r.innerHTML = `<span>${lbl}</span><kbd class="pf-kbd">${key}</kbd>`;
        list.appendChild(r);
      }
      card.appendChild(list);
      card.appendChild(createButton({ label: "Open full shortcuts guide", variant: "secondary", size: "sm", icon: "keyboard", onClick: () => { dlg.close(); openShortcutsDialog(); } }));
      content.appendChild(card);
    }

    // ── LANGUAGE ──
    if ((showAll || activeCat === "language") && matches("language english bangla bengali localization font")) {
      const card = makeGroup(t("languageLabel"), t("languageDesc"));
      card.appendChild(createSegmentedControl({
        ariaLabel: t("languageLabel"),
        value: draft.language,
        options: [
          { value: "en", label: "English" },
          { value: "bn", label: "বাংলা (Bangla)" },
        ],
        onChange: (v) => {
          livePreview({ language: v });
          renderNav();
          renderContent();
        },
      }));
      const preview = document.createElement("div");
      preview.style.cssText = "padding:12px;border-radius:6px;background:var(--bg-surface-0);border:1px solid var(--border-subtle);font-size:var(--text-base);line-height:1.55;";
      preview.textContent = draft.language === "bn"
        ? "পিডিএফপরি — ১০০% অফলাইন এবং দ্রুত পিডিএফ রিডার ও এডিটর।"
        : "PDFpori — 100% offline desktop PDF reader, annotator, and editor.";
      card.appendChild(preview);
      content.appendChild(card);
    }

    // ── OCR ──
    if ((showAll || activeCat === "ocr") && matches("ocr recognize text scanned page alert tesseract offline")) {
      const card = makeGroup("Text Recognition (Offline OCR)", "Powered by bundled Tesseract 5.5 — never sends documents online.");
      card.appendChild(createSwitch({
        checked: draft.showScannedPageAlert,
        label: "Show Scanned Page Alert",
        description: "Offer to run text recognition automatically when opening an image-only scanned PDF.",
        onChange: (v) => { draft.showScannedPageAlert = v; },
      }));
      const tab = getActiveTab();
      card.appendChild(createButton({
        label: "Open Recognize Text dialog",
        variant: "secondary",
        size: "sm",
        icon: "scan-text",
        disabled: !tab,
        onClick: () => {
          dlg.close();
          window.__pdfporiOcrUI && window.__pdfporiOcrUI.openRecognizeTextDialog({ filePath: tab.filePath, currentPage: tab.currentPage || 1, totalPages: tab.totalPages || 1 });
        },
      }));
      content.appendChild(card);
    }

    // ── PRIVACY ──
    if ((showAll || activeCat === "privacy") && matches("privacy offline telemetry local data recent clear uninstall")) {
      const card = makeGroup("Offline Privacy & Data", "PDFpori processes every document 100% locally on your computer with zero telemetry.");
      card.appendChild(createBanner({
        tone: "success",
        title: "Strict Offline Processing",
        message: "No PDFs, annotations, signatures, or OCR text ever leave your device.",
      }));
      const row = document.createElement("div");
      row.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;";
      row.append(
        createButton({
          label: "Clear recent files list",
          variant: "secondary",
          size: "sm",
          icon: "trash",
          onClick: async () => {
            if (window.electronAPI && window.electronAPI.clearRecentFiles) await window.electronAPI.clearRecentFiles();
            qt && qt.getState().setRecentFiles([]);
            qt && qt.getState().showToast("Cleared recent files", "success");
          },
        }),
        createButton({
          label: "Uninstall PDFpori...",
          variant: "danger",
          size: "sm",
          onClick: () => openUninstallConfirmDialog(),
        })
      );
      card.appendChild(row);
      content.appendChild(card);
    }

    if (!content.childNodes.length) {
      content.innerHTML = `<div class="pf-field-hint" style="padding:24px;text-align:center;">No settings match "${esc(searchQ)}".</div>`;
    }
  }

  searchInp.oninput = () => {
    searchQ = searchInp.value.trim().toLowerCase();
    renderNav();
    renderContent();
  };

  renderNav();
  renderContent();

  if (window.electronAPI && window.electronAPI.getDiskCacheStats) {
    window.electronAPI.getDiskCacheStats().then((st) => {
      diskStats = st;
      const elInfo = content.querySelector("[data-pf-disk-info]");
      if (elInfo && st) elInfo.textContent = `${st.totalMb} MB used (${st.renderFiles} pages, ${st.indexFiles} indexes)`;
    }).catch(() => {});
  }

  const savedBaseline = { ...currentAppearance };
  let committed = false;

  const dlg = openDialog({
    id: "pf-settings-dialog",
    title: t("settings"),
    description: "Customize appearance, display, performance, language, OCR, and privacy.",
    icon: "settings",
    width: "760px",
    body: container,
    footerButtons: [
      {
        label: t("cancel"),
        variant: "secondary",
        onClick: (d) => {
          applyAppearance(savedBaseline);
          d.close();
        },
      },
      {
        label: t("save"),
        variant: "primary",
        icon: "check",
        onClick: async (d) => {
          committed = true;
          await persistSettings({ ...draft, autoFitOnOpen: draft.defaultZoom === 0 });
          qt && qt.getState().showToast("Settings saved", "success");
          d.close();
        },
      },
    ],
    onClose: () => {
      if (!committed) applyAppearance(savedBaseline);
      if (qt && qt.getState().showSettingsModal) qt.getState().setShowSettingsModal(false);
    },
  });
  dlg.bodyEl.style.padding = "0";
}

function openUninstallConfirmDialog() {
  let deleteData = false;
  const body = document.createElement("div");
  body.style.cssText = "display:grid;gap:12px;";
  body.innerHTML = `<p style="margin:0;font-size:var(--text-sm);color:var(--text-secondary);">Are you sure you want to uninstall PDFpori? Program files, shortcuts, and file associations will be removed.</p>`;
  const chk = document.createElement("label");
  chk.className = "pf-checkbox";
  chk.innerHTML = `<input type="checkbox" /><span>Also delete my personal settings, signatures, and recent files</span>`;
  chk.querySelector("input").onchange = (ev) => { deleteData = ev.target.checked; };
  body.appendChild(chk);

  openDialog({
    id: "pf-uninstall-dlg",
    title: "Uninstall PDFpori",
    icon: "alert-triangle",
    width: "440px",
    body,
    footerButtons: [
      { label: "Cancel", variant: "secondary", onClick: (d) => d.close() },
      {
        label: "Uninstall now",
        variant: "danger",
        onClick: async (d) => {
          try {
            if (window.electronAPI && window.electronAPI.uninstallApp) {
              await window.electronAPI.uninstallApp({ deleteUserData: deleteData });
            }
            setTimeout(() => {
              if (window.electronAPI && window.electronAPI.quitApp) window.electronAPI.quitApp();
              else window.close();
            }, 600);
          } catch (err) {
            const f = friendlyError(err && err.message ? err.message : err);
            getQt() && getQt().getState().showToast(f.title, "error");
            d.close();
          }
        },
      },
    ],
  });
}

// ============================================================================
// COMMAND PALETTE (Ctrl+K) — Step 4
// ============================================================================
export function openCommandPalette() {
  const qt = getQt();
  const st = qt ? qt.getState() : null;
  const tab = getActiveTab();

  const commands = [
    { group: "File", label: "Open PDF file...", shortcut: "Ctrl+O", icon: "folder-open", run: () => window.__pdfporiPickAndOpenPDFs && qt && window.__pdfporiPickAndOpenPDFs(qt.getState().addTab, qt.getState().setRecentFiles) },
    ...(tab ? [
      { group: "File", label: "Save document", shortcut: "Ctrl+S", icon: "save", run: () => qt.getState().triggerAction("save") },
      { group: "File", label: "Save as...", shortcut: "Ctrl+Shift+S", icon: "save", run: () => qt.getState().triggerAction("saveAs") },
      { group: "File", label: "Print document...", shortcut: "Ctrl+P", icon: "printer", run: () => qt.getState().triggerAction("print") },
      { group: "File", label: "Export PDF...", icon: "download", run: () => qt.getState().triggerAction("export") },
      { group: "Document", label: "Find in document", shortcut: "Ctrl+F", icon: "search", run: () => qt.getState().setSearchBarOpen(true) },
      { group: "Document", label: "Go to page...", shortcut: "Ctrl+G", icon: "file-pdf", run: () => openGoToPageDialog() },
      { group: "Document", label: "Recognize text (OCR)...", icon: "scan-text", run: () => window.__pdfporiOcrUI && window.__pdfporiOcrUI.openRecognizeTextDialog({ filePath: tab.filePath, currentPage: tab.currentPage || 1, totalPages: tab.totalPages || 1 }) },
      { group: "Document", label: "Edit PDF", icon: "edit", run: () => { qt.getState().openEditPdfPanel(); qt.getState().setActiveTool("editText"); } },
      { group: "Document", label: "Highlight tool", icon: "highlighter", run: () => qt.getState().setActiveTool("highlight") },
      { group: "Document", label: "Fill & Sign", icon: "form", run: () => { qt.getState().setRightPanelTab("fillsign"); qt.getState().setShowSignatureModal(true); } },
      { group: "Document", label: "Organize pages", icon: "layers", run: () => qt.getState().triggerAction("organize") },
      { group: "Document", label: "Rotate page +90°", icon: "rotate-cw", run: () => qt.getState().triggerAction("rotateRight") },
      { group: "View", label: "Zoom in", shortcut: "Ctrl++", icon: "plus", run: () => qt.getState().triggerAction("zoomIn") },
      { group: "View", label: "Zoom out", shortcut: "Ctrl+-", icon: "minus", run: () => qt.getState().triggerAction("zoomOut") },
      { group: "View", label: "Fit width", icon: "sliders", run: () => qt.getState().triggerAction("fitWidth") },
      { group: "View", label: "Fit page", icon: "monitor", run: () => qt.getState().triggerAction("fitPage") },
      { group: "View", label: "Actual size (100%)", shortcut: "Ctrl+0", icon: "monitor", run: () => qt.getState().triggerAction("actualSize") },
    ] : []),
    { group: "Navigation", label: "Go to Home", icon: "home", run: () => qt && qt.getState().setActiveTabId("home") },
    { group: "Navigation", label: "Go to Tools hub", icon: "grid", run: () => qt && qt.getState().setActiveTabId("tools") },
    ...(st && st.openTabs ? st.openTabs.map((tb) => ({
      group: "Open Tabs",
      label: `Switch to ${tb.fileName}`,
      icon: "file-pdf",
      run: () => qt.getState().setActiveTabId(tb.id),
    })) : []),
    { group: "Appearance", label: "Theme: Dark", icon: "moon", run: () => persistSettings({ theme: "dark" }) },
    { group: "Appearance", label: "Theme: Light", icon: "sun", run: () => persistSettings({ theme: "light" }) },
    { group: "Appearance", label: "Theme: High contrast", icon: "contrast", run: () => persistSettings({ theme: "high-contrast" }) },
    { group: "Appearance", label: "Theme: Follow Windows", icon: "monitor", run: () => persistSettings({ theme: "system" }) },
    { group: "Appearance", label: currentAppearance.compactMode ? "Disable compact mode" : "Enable compact mode", icon: "sliders", run: () => persistSettings({ compactMode: !currentAppearance.compactMode }) },
    { group: "Appearance", label: currentAppearance.showStatusBar === false ? "Show status bar" : "Hide status bar", icon: "monitor", run: () => persistSettings({ showStatusBar: currentAppearance.showStatusBar === false }) },
    { group: "Appearance", label: "Customize toolbar...", icon: "sliders", run: () => openToolbarCustomizer() },
    { group: "Help", label: "Open Settings...", shortcut: "Ctrl+,", icon: "settings", run: () => openSettingsDialog("appearance") },
    { group: "Help", label: "Keyboard shortcuts guide", shortcut: "Ctrl+/", icon: "keyboard", run: () => openShortcutsDialog() },
    { group: "Help", label: "Replay quick onboarding tour", icon: "sparkles", run: () => openOnboardingTour(true) },
    { group: "View", label: "Toggle full screen", shortcut: "F11", icon: "monitor", run: () => qt && qt.getState().toggleFullScreen() },
  ];

  const box = document.createElement("div");
  box.className = "pf-cmd-panel";
  const searchRow = document.createElement("div");
  searchRow.className = "pf-cmd-search-row";
  searchRow.innerHTML = iconHtml("search", 18);
  const inp = document.createElement("input");
  inp.type = "text";
  inp.className = "pf-cmd-search-input";
  inp.placeholder = t("searchCommands");
  inp.setAttribute("autofocus", "");
  inp.setAttribute("aria-label", t("commandPalette"));
  searchRow.appendChild(inp);

  const list = document.createElement("div");
  list.className = "pf-cmd-list";
  list.setAttribute("role", "listbox");
  box.append(searchRow, list);

  let filtered = commands;
  let selIdx = 0;

  const render = () => {
    const q = inp.value.trim().toLowerCase();
    filtered = commands.filter((c) => !q || c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));
    if (selIdx >= filtered.length) selIdx = Math.max(0, filtered.length - 1);
    list.innerHTML = "";
    if (!filtered.length) {
      list.innerHTML = `<div class="pf-combobox-empty">No matching commands</div>`;
      return;
    }
    let lastGroup = null;
    filtered.forEach((cmd, idx) => {
      if (cmd.group !== lastGroup) {
        lastGroup = cmd.group;
        const g = document.createElement("div");
        g.className = "pf-cmd-group";
        g.textContent = cmd.group;
        list.appendChild(g);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "option";
      btn.className = `pf-cmd-item${idx === selIdx ? " is-selected" : ""}`;
      btn.innerHTML = `<span class="pf-menu-left">${iconHtml(cmd.icon, 16)}<span>${esc(cmd.label)}</span></span>${cmd.shortcut ? `<kbd class="pf-kbd">${esc(cmd.shortcut)}</kbd>` : ""}`;
      btn.onmouseenter = () => { selIdx = idx; highlightSelected(); };
      btn.onclick = () => { dlg.close(); cmd.run && cmd.run(); };
      list.appendChild(btn);
    });
  };

  const highlightSelected = () => {
    const items = list.querySelectorAll(".pf-cmd-item");
    items.forEach((el, i) => {
      el.classList.toggle("is-selected", i === selIdx);
      if (i === selIdx) el.scrollIntoView({ block: "nearest" });
    });
  };

  inp.oninput = () => { selIdx = 0; render(); };
  inp.onkeydown = (ev) => {
    if (ev.key === "ArrowDown") { ev.preventDefault(); selIdx = (selIdx + 1) % Math.max(1, filtered.length); highlightSelected(); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); selIdx = (selIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length); highlightSelected(); }
    else if (ev.key === "Enter" && filtered[selIdx]) { ev.preventDefault(); const c = filtered[selIdx]; dlg.close(); c.run && c.run(); }
  };

  render();
  const dlg = openDialog({
    id: "pf-command-palette",
    title: t("commandPalette"),
    icon: "command",
    width: "560px",
    body: box,
  });
  dlg.bodyEl.style.padding = "0";
}

// ============================================================================
// KEYBOARD SHORTCUTS CHEAT SHEET (Ctrl+/ or F1) — Step 4
// ============================================================================
export function openShortcutsDialog() {
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:grid;gap:14px;";
  const search = document.createElement("input");
  search.type = "search";
  search.className = "pf-input";
  search.placeholder = "Filter shortcuts...";
  search.setAttribute("autofocus", "");
  const grid = document.createElement("div");
  grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;";
  wrap.append(search, grid);

  const render = (q = "") => {
    const ql = q.trim().toLowerCase();
    grid.innerHTML = "";
    for (const grp of SHORTCUTS_DATA) {
      const items = grp.items.filter(([l, k]) => !ql || l.toLowerCase().includes(ql) || k.toLowerCase().includes(ql));
      if (!items.length) continue;
      const card = document.createElement("div");
      card.className = "pf-settings-card";
      card.innerHTML = `<h3 class="pf-settings-section-title">${esc(grp.group)}</h3>`;
      for (const [label, key] of items) {
        const row = document.createElement("div");
        row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:var(--text-xs);padding:4px 0;border-bottom:1px solid var(--border-subtle);";
        row.innerHTML = `<span style="color:var(--text-secondary)">${esc(label)}</span><kbd class="pf-kbd">${esc(key)}</kbd>`;
        card.appendChild(row);
      }
      grid.appendChild(card);
    }
  };
  search.oninput = () => render(search.value);
  render("");

  openDialog({
    id: "pf-shortcuts-dialog",
    title: t("shortcuts"),
    description: "Press Ctrl+K anytime to search and trigger any action.",
    icon: "keyboard",
    width: "680px",
    body: wrap,
    footerButtons: [{ label: t("close"), variant: "primary", onClick: (d) => d.close() }],
  });
}

// ============================================================================
// CUSTOMIZE TOOLBAR DIALOG (Step 3c — show/hide/reorder sections)
// ============================================================================
const DEFAULT_TB_SECTIONS = [
  { id: "file", label: "File (Save, Save As, Print)" },
  { id: "history", label: "History (Undo, Redo)" },
  { id: "navigate", label: "Navigate (Search, Page box)" },
  { id: "tools", label: "Tools (Select, Hand, Zoom)" },
  { id: "view", label: "View (Layout, Rotate, Read Aloud)" },
  { id: "annotate", label: "Annotate (Highlight, Text, Draw, Shapes)" },
  { id: "actions", label: "Primary Actions (Edit PDF, Export)" },
];

function getToolbarConfig() {
  const cfg = currentAppearance.toolbarConfig;
  if (cfg && Array.isArray(cfg.order) && Array.isArray(cfg.hidden)) return cfg;
  return { order: DEFAULT_TB_SECTIONS.map((s) => s.id), hidden: [] };
}

function applyToolbarConfig() {
  const cfg = currentAppearance.toolbarConfig;
  if (!cfg || !Array.isArray(cfg.order) || !Array.isArray(cfg.hidden)) return;
  const bar = document.querySelector(".bg-toolbar");
  if (!bar) return;
  const groups = Array.from(bar.children).filter((ch) => ch.tagName === "DIV" && !ch.classList.contains("pf-tb-custom-btn"));
  groups.forEach((g, idx) => {
    const def = DEFAULT_TB_SECTIONS[Math.min(idx, DEFAULT_TB_SECTIONS.length - 1)];
    if (!def) return;
    g.setAttribute("data-pf-tb-group", def.id);
    const hidden = cfg.hidden.includes(def.id);
    g.style.display = hidden ? "none" : "";
    const ord = cfg.order.indexOf(def.id);
    g.style.order = ord >= 0 ? String(ord) : "";
  });
}

export function openToolbarCustomizer() {
  const cfg = JSON.parse(JSON.stringify(getToolbarConfig()));
  const list = document.createElement("div");
  list.style.cssText = "display:flex;flex-direction:column;gap:8px;";

  const render = () => {
    list.innerHTML = "";
    cfg.order.forEach((id, idx) => {
      const meta = DEFAULT_TB_SECTIONS.find((s) => s.id === id);
      if (!meta) return;
      const visible = !cfg.hidden.includes(id);
      const row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-radius:6px;background:var(--bg-surface-3);border:1px solid var(--border-subtle);";
      const left = document.createElement("label");
      left.className = "pf-checkbox";
      left.innerHTML = `<input type="checkbox" ${visible ? "checked" : ""} /><span>${esc(meta.label)}</span>`;
      left.querySelector("input").onchange = (ev) => {
        if (ev.target.checked) cfg.hidden = cfg.hidden.filter((x) => x !== id);
        else if (!cfg.hidden.includes(id)) cfg.hidden.push(id);
      };
      const controls = document.createElement("div");
      controls.style.cssText = "display:flex;gap:4px;";
      const up = createButton({ variant: "icon", icon: "chevron-up", title: "Move earlier", disabled: idx === 0, onClick: () => { [cfg.order[idx - 1], cfg.order[idx]] = [cfg.order[idx], cfg.order[idx - 1]]; render(); } });
      const dn = createButton({ variant: "icon", icon: "chevron-down", title: "Move later", disabled: idx === cfg.order.length - 1, onClick: () => { [cfg.order[idx + 1], cfg.order[idx]] = [cfg.order[idx], cfg.order[idx + 1]]; render(); } });
      controls.append(up, dn);
      row.append(left, controls);
      list.appendChild(row);
    });
  };
  render();

  openDialog({
    id: "pf-toolbar-customizer",
    title: t("customizeToolbar"),
    description: t("customizeToolbarDesc"),
    icon: "sliders",
    width: "480px",
    body: list,
    footerButtons: [
      { label: t("resetDefaults"), variant: "ghost", onClick: async (d) => { await persistSettings({ toolbarConfig: { order: DEFAULT_TB_SECTIONS.map((s) => s.id), hidden: [] } }); d.close(); } },
      { label: t("cancel"), variant: "secondary", onClick: (d) => d.close() },
      { label: t("apply"), variant: "primary", onClick: async (d) => { await persistSettings({ toolbarConfig: cfg }); getQt() && getQt().getState().showToast("Toolbar updated", "success"); d.close(); } },
    ],
  });
}

// ============================================================================
// FIRST-RUN 3-STEP SKIPPABLE ONBOARDING TOUR & FIRST-USE TOOLTIPS (Step 4)
// ============================================================================
export function openOnboardingTour(force = false) {
  if (!force && currentAppearance.onboardingCompleted) return;
  if (document.getElementById("pf-onboarding-dlg")) return;

  const steps = [
    { icon: "folder-open", title: t("onboardStep1Title"), desc: t("onboardStep1Desc") },
    { icon: "sparkles", title: t("onboardStep2Title"), desc: t("onboardStep2Desc") },
    { icon: "keyboard", title: t("onboardStep3Title"), desc: t("onboardStep3Desc") },
  ];
  let idx = 0;

  const body = document.createElement("div");
  body.style.cssText = "display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;padding:12px 8px;";

  const renderStep = () => {
    const s = steps[idx];
    body.innerHTML = `
      <div class="pf-empty-icon">${iconHtml(s.icon, 28)}</div>
      <div style="font-size:var(--text-lg);font-weight:600;color:var(--text-primary);">${esc(s.title)}</div>
      <p style="margin:0;font-size:var(--text-sm);color:var(--text-secondary);max-width:400px;line-height:1.55;">${esc(s.desc)}</p>
      <div class="pf-onboard-steps" aria-label="Step ${idx + 1} of ${steps.length}">
        ${steps.map((_, i) => `<span class="pf-onboard-dot${i === idx ? " is-active" : ""}"></span>`).join("")}
      </div>
    `;
    const nextBtn = dlg && dlg.footerEl && dlg.footerEl.querySelector("[data-pf-onboard-next]");
    if (nextBtn) nextBtn.textContent = idx === steps.length - 1 ? t("startUsing") : t("nextStep");
  };

  const finish = () => {
    persistSettings({ onboardingCompleted: true });
    dlg.close();
  };

  const dlg = openDialog({
    id: "pf-onboarding-dlg",
    title: "Welcome to PDFpori",
    description: "Quick 3-step guide (100% offline)",
    icon: "sparkles",
    width: "480px",
    body,
    footerButtons: [
      { label: t("skipTour"), variant: "ghost", onClick: finish },
      {
        label: t("nextStep"),
        variant: "primary",
        onClick: () => {
          if (idx < steps.length - 1) { idx++; renderStep(); }
          else finish();
        },
      },
    ],
    onClose: () => {
      if (!currentAppearance.onboardingCompleted) persistSettings({ onboardingCompleted: true });
    },
  });
  const btns = dlg.footerEl.querySelectorAll("button");
  if (btns[1]) btns[1].setAttribute("data-pf-onboard-next", "1");
  renderStep();
}

function showFirstUseTip(toolKey, title, message) {
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(STORAGE.firstUseTips) || "{}"); } catch {}
  if (seen[toolKey]) return;
  seen[toolKey] = true;
  try { localStorage.setItem(STORAGE.firstUseTips, JSON.stringify(seen)); } catch {}

  const old = document.querySelector(".pf-firstuse-tip");
  if (old) old.remove();
  const tip = document.createElement("div");
  tip.className = "pf-firstuse-tip";
  tip.setAttribute("role", "status");
  tip.innerHTML = `
    <span style="color:var(--accent-text);flex-shrink:0;margin-top:2px;">${iconHtml("info", 18)}</span>
    <div style="flex:1;min-width:0;">
      <div style="font-weight:600;margin-bottom:2px;">${esc(title)}</div>
      <div style="color:var(--text-secondary);line-height:1.45;">${esc(message)}</div>
    </div>
  `;
  const close = createButton({ variant: "icon", icon: "x", title: "Dismiss", onClick: () => tip.remove() });
  tip.appendChild(close);
  document.body.appendChild(tip);
  setTimeout(() => { if (document.contains(tip)) tip.remove(); }, 7500);
}

// ============================================================================
// LIVE DOM ENHANCERS (TabBar Overflow, Toolbar Controls, Left Resize,
// Right Live Preview & Comments, Home Quick Cards/Search, Tools Hub Categories)
// ============================================================================
function enhanceTabBar() {
  const tabbar = document.querySelector(".bg-tabbar");
  if (!tabbar) return;
  const strip = tabbar.querySelector(".overflow-x-auto");
  if (!strip || tabbar.querySelector(".pf-tab-overflow-controls")) return;

  const ctrl = document.createElement("div");
  ctrl.className = "pf-tab-overflow-controls";
  const btnL = document.createElement("button");
  btnL.type = "button";
  btnL.className = "pf-tab-scroll-btn";
  btnL.setAttribute("aria-label", t("scrollTabsLeft"));
  btnL.setAttribute("data-pdfpori-tip", t("scrollTabsLeft"));
  btnL.innerHTML = iconHtml("chevron-left", 16);
  btnL.onclick = () => strip.scrollBy({ left: -180, behavior: "smooth" });

  const btnR = document.createElement("button");
  btnR.type = "button";
  btnR.className = "pf-tab-scroll-btn";
  btnR.setAttribute("aria-label", t("scrollTabsRight"));
  btnR.setAttribute("data-pdfpori-tip", t("scrollTabsRight"));
  btnR.innerHTML = iconHtml("chevron-right", 16);
  btnR.onclick = () => strip.scrollBy({ left: 180, behavior: "smooth" });

  const btnAll = document.createElement("button");
  btnAll.type = "button";
  btnAll.className = "pf-tab-scroll-btn";
  btnAll.setAttribute("aria-label", t("allTabs"));
  btnAll.setAttribute("data-pdfpori-tip", t("allTabs"));
  btnAll.innerHTML = iconHtml("chevron-down", 16);
  btnAll.onclick = (ev) => {
    ev.stopPropagation();
    const qt = getQt();
    if (!qt) return;
    const st = qt.getState();
    const items = [
      { label: t("home"), icon: "home", checked: st.activeTabId === "home", action: () => st.setActiveTabId("home") },
      { label: t("tools"), icon: "grid", checked: st.activeTabId === "tools", action: () => st.setActiveTabId("tools") },
    ];
    if (st.openTabs && st.openTabs.length) {
      items.push({ separator: true });
      for (const tb of st.openTabs) {
        items.push({
          label: `${tb.isDirty ? "• " : ""}${tb.fileName}`,
          icon: "file-pdf",
          checked: st.activeTabId === tb.id,
          action: () => st.setActiveTabId(tb.id),
        });
      }
    }
    openMenuWithShortcuts({ anchorRect: btnAll.getBoundingClientRect(), items });
  };

  ctrl.append(btnL, btnR, btnAll);
  strip.parentNode.insertBefore(ctrl, strip.nextSibling);
}

function enhanceTitleBarMenus() {
  const titlebar = document.querySelector(".bg-titlebar");
  if (!titlebar) return;

  // Never mutate React-owned children inside open dropdown menus (preserves hover & click).
  // Only add a single Command Palette trigger button in titlebar right actions once.
  const rightArea = titlebar.lastElementChild;
  if (rightArea && !rightArea.querySelector("[data-pf-tb-cmd]")) {
    const cmd = document.createElement("button");
    cmd.type = "button";
    cmd.setAttribute("data-pf-tb-cmd", "1");
    cmd.className = "pf-btn pf-btn-ghost";
    cmd.style.cssText = "min-height:22px;height:22px;padding-inline:8px;margin-inline-end:4px;font-size:12px;border:1px solid var(--border-subtle);";
    cmd.setAttribute("data-pdfpori-tip", "Command palette (Ctrl+K)");
    cmd.innerHTML = `${iconHtml("search", 13)}<span>Search</span><kbd class="pf-kbd" style="font-size:10px;padding:0 4px;">Ctrl+K</kbd>`;
    cmd.onclick = () => openCommandPalette();
    rightArea.insertBefore(cmd, rightArea.firstChild);
  }
}

function enhanceMainToolbar() {
  const toolbar = document.querySelector(".bg-toolbar");
  if (!toolbar) return;
  applyToolbarConfig();

  if (!toolbar.querySelector(".pf-tb-custom-btn")) {
    const wrap = document.createElement("div");
    wrap.className = "pf-tb-custom-btn";
    wrap.style.cssText = "display:inline-flex;align-items:center;gap:2px;margin-inline-start:4px;flex-shrink:0;";
    const themeBtn = createButton({
      variant: "icon",
      icon: "contrast",
      title: "Switch Theme (Follow Windows / Dark / Light / High Contrast)",
      onClick: () => {
        const order = ["system", "dark", "light", "high-contrast"];
        const next = order[(order.indexOf(currentAppearance.theme || "system") + 1) % order.length];
        persistSettings({ theme: next });
      },
    });
    themeBtn.style.cssText = "width:26px;height:26px;min-width:26px;min-height:26px;";
    const custBtn = createButton({
      variant: "icon",
      icon: "sliders",
      title: "Customize Toolbar",
      onClick: () => openToolbarCustomizer(),
    });
    custBtn.style.cssText = "width:26px;height:26px;min-width:26px;min-height:26px;";
    wrap.append(themeBtn, custBtn);
    toolbar.appendChild(wrap);
  }
}

function enhanceLeftSidebar() {
  // Add Search button to left sidebar rail + draggable resize handle on left panel
  document.querySelectorAll(".w-10.border-r").forEach((rail) => {
    if (!rail.querySelector("[data-pf-rail-search]")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-pf-rail-search", "1");
      btn.className = "w-7 h-7 rounded flex items-center justify-center transition-colors hover:bg-[#34343d] hover:text-gray-200";
      btn.setAttribute("data-pdfpori-tip", "Search in document (Ctrl+F)");
      btn.innerHTML = iconHtml("search", 16);
      btn.onclick = () => {
        const qt = getQt();
        qt && qt.getState().setSearchBarOpen(!qt.getState().searchBarOpen);
      };
      rail.appendChild(btn);
    }
    const panel = rail.nextElementSibling;
    const parent = rail.parentNode;
    if (!panel || !panel.classList.contains("w-56")) {
      // Remove any orphaned resize handle when sidebar is collapsed
      if (parent) parent.querySelectorAll(":scope > .pf-resize-handle").forEach((h) => h.remove());
      return;
    }
    if (!panel.dataset.pfResizable) {
      panel.dataset.pfResizable = "1";
      const savedW = parseInt(localStorage.getItem(STORAGE.leftWidth) || "224", 10);
      panel.style.width = `${Math.max(180, Math.min(420, savedW))}px`;

      if (parent) parent.querySelectorAll(":scope > .pf-resize-handle").forEach((h) => h.remove());
      const handle = document.createElement("div");
      handle.className = "pf-resize-handle";
      handle.setAttribute("role", "separator");
      handle.setAttribute("aria-orientation", "vertical");
      handle.setAttribute("aria-label", "Resize left sidebar");
      handle.onpointerdown = (ev) => {
        ev.preventDefault();
        handle.classList.add("is-dragging");
        const startX = ev.clientX;
        const startW = panel.getBoundingClientRect().width;
        const onMove = (e2) => {
          const nextW = Math.max(180, Math.min(420, Math.round(startW + (e2.clientX - startX))));
          panel.style.width = `${nextW}px`;
        };
        const onUp = () => {
          handle.classList.remove("is-dragging");
          localStorage.setItem(STORAGE.leftWidth, String(Math.round(panel.getBoundingClientRect().width)));
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      };
      parent.insertBefore(handle, panel.nextSibling);
    }
  });
}

function enhanceRightSidebar() {
  const qt = getQt();
  if (!qt) return;
  const st = qt.getState();
  if (!st.rightPanelOpen) return;

  // Live preview card inside Edit PDF / Edit Page right panel
  const rightPanel = document.querySelector(".w-76.border-l");
  if (!rightPanel) return;
  const scrollBody = rightPanel.querySelector(".overflow-y-auto");
  if (!scrollBody) return;

  const isEditTab = st.rightPanelTab === "edit" || st.rightPanelTab === "pageEdit";
  const existingPrev = scrollBody.querySelector("[data-pf-live-preview]");
  if (!isEditTab && existingPrev) {
    existingPrev.remove();
  } else if (isEditTab && !existingPrev) {
    const box = document.createElement("div");
    box.setAttribute("data-pf-live-preview", "1");
    box.style.cssText = "margin-bottom:10px;display:grid;gap:4px;";
    box.innerHTML = `<div class="pf-label">Live style preview</div><div class="pf-live-preview" data-pf-preview-sample>Sample Text • বাংলা</div>`;
    scrollBody.insertBefore(box, scrollBody.firstChild);
  }
  const sample = scrollBody.querySelector("[data-pf-preview-sample]");
  if (sample) {
    const ff = st.fontFamily === "times" ? "'Noto Serif', serif" : st.fontFamily === "courier" ? "var(--font-mono)" : `'${st.fontFamily || "Noto Sans"}', var(--font-sans)`;
    sample.style.fontFamily = ff;
    sample.style.fontSize = `${Math.max(12, Math.min(28, Number(st.fontSize) || 14))}px`;
    sample.style.fontWeight = st.textBold ? "700" : "400";
    sample.style.fontStyle = st.textItalic ? "italic" : "normal";
    sample.style.color = st.activeColor || "#11141a";
    sample.style.opacity = String(st.drawOpacity ?? 1);
  }

  // Clean up comments bar when not on comments tab
  const existingCmtBar = scrollBody.querySelector("[data-pf-comments-bar]");
  if (st.rightPanelTab !== "comments" && existingCmtBar) {
    existingCmtBar.remove();
  }

  // Comments Filter / Sort / Resolve / Reply enhancement (Step 3k)
  if (st.rightPanelTab === "comments" && !scrollBody.querySelector("[data-pf-comments-bar]")) {
    let meta = {};
    try { meta = JSON.parse(localStorage.getItem(STORAGE.commentMeta) || "{}"); } catch {}
    const saveMeta = () => { try { localStorage.setItem(STORAGE.commentMeta, JSON.stringify(meta)); } catch {} };

    const bar = document.createElement("div");
    bar.setAttribute("data-pf-comments-bar", "1");
    bar.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--border-subtle);";
    let filterMode = "all";
    const seg = createSegmentedControl({
      ariaLabel: "Filter comments",
      value: "all",
      options: [
        { value: "all", label: t("commentsFilterAll") },
        { value: "open", label: t("commentsFilterOpen") },
        { value: "resolved", label: t("commentsFilterResolved") },
      ],
      onChange: (v) => { filterMode = v; applyFilter(); },
    });
    bar.appendChild(seg);
    scrollBody.insertBefore(bar, scrollBody.firstChild);

    const applyFilter = () => {
      scrollBody.querySelectorAll("[data-pf-comment-card]").forEach((card) => {
        const key = card.getAttribute("data-pf-comment-card");
        const isRes = !!(meta[key] && meta[key].resolved);
        card.style.display = filterMode === "all" || (filterMode === "resolved" && isRes) || (filterMode === "open" && !isRes) ? "" : "none";
      });
    };

    // Attach resolve + reply controls to each rendered annotation item card
    const cards = Array.from(scrollBody.querySelectorAll(".rounded.border")).slice(0, 60);
    cards.forEach((card, i) => {
      if (card.getAttribute("data-pf-comment-card")) return;
      const key = `${(getActiveTab() && getActiveTab().filePath) || "doc"}::${i}::${(card.textContent || "").slice(0, 24)}`;
      card.setAttribute("data-pf-comment-card", key);
      const itemMeta = meta[key] || { resolved: false, replies: [] };
      const footer = document.createElement("div");
      footer.style.cssText = "display:flex;flex-direction:column;gap:6px;margin-top:6px;padding-top:6px;border-top:1px solid var(--border-subtle);";
      const renderMeta = () => {
        footer.innerHTML = "";
        const row = document.createElement("div");
        row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:6px;";
        const badge = createBadge(itemMeta.resolved ? "Resolved" : "Open", itemMeta.resolved ? "success" : "neutral");
        const resBtn = createButton({
          label: itemMeta.resolved ? t("reopen") : t("resolve"),
          variant: "ghost",
          size: "sm",
          onClick: (ev) => {
            ev.stopPropagation();
            itemMeta.resolved = !itemMeta.resolved;
            meta[key] = itemMeta;
            saveMeta();
            renderMeta();
            applyFilter();
          },
        });
        resBtn.style.minHeight = "24px";
        row.append(badge, resBtn);
        footer.appendChild(row);
        if (itemMeta.replies && itemMeta.replies.length) {
          for (const rp of itemMeta.replies) {
            const rDiv = document.createElement("div");
            rDiv.style.cssText = "padding:4px 8px;border-radius:4px;background:var(--bg-surface-0);font-size:12px;color:var(--text-secondary);";
            rDiv.innerHTML = `<strong style="color:var(--text-primary)">You</strong> <span style="color:var(--text-muted);font-size:11px;">${esc(formatRelativeTime(rp.at))}</span><div>${esc(rp.text)}</div>`;
            footer.appendChild(rDiv);
          }
        }
        const replyInp = document.createElement("input");
        replyInp.type = "text";
        replyInp.className = "pf-input";
        replyInp.style.minHeight = "26px";
        replyInp.style.fontSize = "12px";
        replyInp.placeholder = t("replyPlaceholder");
        replyInp.onclick = (ev) => ev.stopPropagation();
        replyInp.onkeydown = (ev) => {
          ev.stopPropagation();
          if (ev.key === "Enter" && replyInp.value.trim()) {
            itemMeta.replies = [...(itemMeta.replies || []), { text: replyInp.value.trim(), at: Date.now() }];
            meta[key] = itemMeta;
            saveMeta();
            replyInp.value = "";
            renderMeta();
          }
        };
        footer.appendChild(replyInp);
      };
      renderMeta();
      card.appendChild(footer);
    });
  }
}

function enhanceHomeScreen() {
  const qt = getQt();
  if (!qt || qt.getState().activeTabId !== "home") return;
  const h1 = Array.from(document.querySelectorAll("h1")).find((el) => /welcome to pdfpori/i.test(el.textContent || ""));
  if (!h1) return;
  const wrapper = h1.closest(".max-w-5xl, .max-w-4xl, .max-w-6xl, .mx-auto");
  if (!wrapper || wrapper.querySelector("[data-pf-home-enhance]")) return;

  const panel = document.createElement("div");
  panel.setAttribute("data-pf-home-enhance", "1");
  panel.style.cssText = "display:grid;gap:var(--space-3);margin-bottom:var(--space-3);";

  // Search + View mode row
  const topRow = document.createElement("div");
  topRow.className = "pf-home-top";
  const searchWrap = document.createElement("div");
  searchWrap.className = "pf-home-search";
  searchWrap.innerHTML = iconHtml("search", 16);
  const searchInp = document.createElement("input");
  searchInp.type = "search";
  searchInp.className = "pf-input";
  searchInp.placeholder = t("searchRecent");
  searchInp.setAttribute("aria-label", t("searchRecent"));
  searchWrap.appendChild(searchInp);

  const curView = localStorage.getItem(STORAGE.homeView) || "list";
  const viewSeg = createSegmentedControl({
    ariaLabel: "Recent files view",
    value: curView,
    options: [
      { value: "list", label: t("listView"), icon: "list" },
      { value: "grid", label: t("gridView"), icon: "grid" },
    ],
    onChange: (v) => {
      localStorage.setItem(STORAGE.homeView, v);
      applyHomeView(v);
    },
  });
  topRow.append(searchWrap, viewSeg);

  // 4 Quick Action Cards
  const qGrid = document.createElement("div");
  qGrid.className = "pf-quick-grid";
  const quickActions = [
    { primary: true, icon: "folder-open", title: t("openFile"), desc: t("openFileDesc"), run: () => window.__pdfporiPickAndOpenPDFs && window.__pdfporiPickAndOpenPDFs(qt.getState().addTab, qt.getState().setRecentFiles) },
    { icon: "combine", title: t("combineFiles"), desc: t("combineFilesDesc"), run: () => { qt.getState().setActiveTabId("tools"); setTimeout(() => { const c = Array.from(document.querySelectorAll("h3")).find((e) => /combine/i.test(e.textContent)); if (c) (c.closest(".cursor-pointer") || c).click(); }, 120); } },
    { icon: "scan-text", title: t("recognizeText"), desc: t("recognizeTextDesc"), run: () => { qt.getState().setActiveTabId("tools"); setTimeout(() => { const c = Array.from(document.querySelectorAll("h3")).find((e) => /ocr|scan/i.test(e.textContent)); if (c) (c.closest(".cursor-pointer") || c).click(); }, 120); } },
    { icon: "grid", title: t("browseTools"), desc: t("browseToolsDesc"), run: () => qt.getState().setActiveTabId("tools") },
  ];
  for (const qa of quickActions) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `pf-quick-card${qa.primary ? " is-primary" : ""}`;
    card.innerHTML = `<div class="pf-quick-icon">${iconHtml(qa.icon, 20)}</div><div class="pf-quick-title">${esc(qa.title)}</div><div class="pf-quick-desc">${esc(qa.desc)}</div>`;
    card.onclick = qa.run;
    qGrid.appendChild(card);
  }
  panel.append(topRow, qGrid);
  wrapper.insertBefore(panel, wrapper.firstChild);

  const applyHomeView = (mode) => {
    const listBox = wrapper.querySelector(".divide-y");
    if (!listBox) return;
    if (mode === "grid") {
      listBox.style.display = "grid";
      listBox.style.gridTemplateColumns = "repeat(auto-fill, minmax(260px, 1fr))";
      listBox.style.gap = "10px";
      listBox.style.padding = "10px";
    } else {
      listBox.style.display = "";
      listBox.style.gridTemplateColumns = "";
      listBox.style.gap = "";
      listBox.style.padding = "";
    }
  };
  applyHomeView(curView);

  searchInp.oninput = () => {
    const q = searchInp.value.trim().toLowerCase();
    const listBox = wrapper.querySelector(".divide-y");
    if (!listBox) return;
    Array.from(listBox.children).forEach((row) => {
      const txt = (row.textContent || "").toLowerCase();
      row.style.display = !q || txt.includes(q) ? "" : "none";
    });
  };
}

function enhanceToolsHub() {
  const qt = getQt();
  if (!qt || qt.getState().activeTabId !== "tools") return;
  const h1 = Array.from(document.querySelectorAll("h1")).find((el) => /tools workspace/i.test(el.textContent || ""));
  if (!h1) return;
  const container = h1.closest(".max-w-5xl");
  if (!container || container.querySelector("[data-pf-tools-enhance]")) return;

  const grid = container.querySelector(".grid");
  if (!grid) return;

  const bar = document.createElement("div");
  bar.setAttribute("data-pf-tools-enhance", "1");
  bar.style.cssText = "display:grid;gap:12px;";

  const topRow = document.createElement("div");
  topRow.className = "pf-tools-bar";
  const searchWrap = document.createElement("div");
  searchWrap.className = "pf-home-search";
  searchWrap.innerHTML = iconHtml("search", 16);
  const searchInp = document.createElement("input");
  searchInp.type = "search";
  searchInp.className = "pf-input";
  searchInp.placeholder = t("searchTools");
  searchWrap.appendChild(searchInp);

  const cats = ["All", "Favorites", "View & Annotate", "Edit", "Organize", "Convert & Export", "Protect", "OCR", "Forms"];
  let activeCat = "All";
  const catSeg = createSegmentedControl({
    ariaLabel: "Tool categories",
    value: "All",
    options: cats.map((c) => ({ value: c, label: c })),
    onChange: (v) => { activeCat = v; filterCards(); },
  });
  topRow.append(searchWrap, catSeg);
  bar.appendChild(topRow);
  grid.parentNode.insertBefore(bar, grid);

  // Tag each existing React tool card with its category & add a favorite pin button
  const cards = Array.from(grid.children);
  const pinnedSet = new Set(currentAppearance.pinnedTools || ["edit", "comment", "combine", "ocr"]);

  cards.forEach((card, idx) => {
    const meta = TOOL_CATALOG[idx] || { id: `tool-${idx}`, category: "Edit" };
    card.dataset.pfToolId = meta.id;
    card.dataset.pfToolCat = meta.category;
    card.style.position = "relative";

    if (!card.querySelector("[data-pf-pin-tool]")) {
      const pinBtn = createButton({
        variant: "icon",
        icon: "star",
        title: pinnedSet.has(meta.id) ? "Remove from Favorites" : "Add to Favorites",
        pressed: pinnedSet.has(meta.id),
        attrs: { "data-pf-pin-tool": meta.id, onPointerDown: (ev) => ev.stopPropagation() },
        onClick: (ev) => {
          ev.stopPropagation();
          ev.preventDefault();
          if (pinnedSet.has(meta.id)) pinnedSet.delete(meta.id);
          else pinnedSet.add(meta.id);
          const isPinned = pinnedSet.has(meta.id);
          pinBtn.classList.toggle("is-active", isPinned);
          pinBtn.setAttribute("aria-pressed", String(isPinned));
          persistSettings({ pinnedTools: Array.from(pinnedSet) });
          filterCards();
        },
      });
      pinBtn.classList.add("pf-tool-pin");
      card.appendChild(pinBtn);
    }

    // Add category badge cleanly
    if (!card.querySelector("[data-pf-cat-badge]")) {
      const b = createBadge(meta.category, "neutral");
      b.setAttribute("data-pf-cat-badge", "1");
      b.style.marginTop = "8px";
      b.style.alignSelf = "flex-start";
      card.appendChild(b);
    }
  });

  const filterCards = () => {
    const q = searchInp.value.trim().toLowerCase();
    cards.forEach((card) => {
      const txt = (card.textContent || "").toLowerCase();
      const id = card.dataset.pfToolId;
      const cat = card.dataset.pfToolCat;
      const matchQ = !q || txt.includes(q);
      const matchC = activeCat === "All" || (activeCat === "Favorites" ? pinnedSet.has(id) : cat === activeCat);
      card.style.display = matchQ && matchC ? "" : "none";
    });
  };
  searchInp.oninput = filterCards;
}

// ============================================================================
// GLOBAL SHORTCUTS, PLAIN-LANGUAGE TOAST WRAPPER & BOOTSTRAP
// ============================================================================
function installGlobalShortcuts() {
  window.addEventListener("keydown", (ev) => {
    const mod = ev.ctrlKey || ev.metaKey;
    if (mod && !ev.altKey && ev.key.toLowerCase() === "k") {
      ev.preventDefault();
      ev.stopPropagation();
      openCommandPalette();
    } else if ((mod && ev.key === "/") || (!mod && !ev.altKey && ev.key === "F1")) {
      ev.preventDefault();
      ev.stopPropagation();
      openShortcutsDialog();
    } else if (mod && ev.key === ",") {
      ev.preventDefault();
      ev.stopPropagation();
      openSettingsDialog("appearance");
    } else if (mod && !ev.shiftKey && ev.key.toLowerCase() === "g") {
      if (getActiveTab()) {
        ev.preventDefault();
        openGoToPageDialog();
      }
    }
  }, true);
}

function wrapFriendlyToasts() {
  const qt = getQt();
  if (!qt) return;
  const st = qt.getState();
  if (st.__pfToastWrapped) return;
  const orig = st.showToast;
  if (typeof orig !== "function") return;
  qt.setState({
    __pfToastWrapped: true,
    showToast: (msg, type = "info") => {
      let clean = msg;
      if (type === "error" && typeof msg === "string" && msg.length > 0) {
        const f = friendlyError(msg);
        clean = f.fix && !f.title.includes(f.fix) ? `${f.title} ${f.fix}` : f.title;
      }
      return orig(clean, type);
    },
  });
}

let enhanceTimer = null;
function scheduleDomEnhancements() {
  if (enhanceTimer || isEnhancingDom) return;
  enhanceTimer = setTimeout(() => {
    enhanceTimer = null;
    isEnhancingDom = true;
    try {
      enhanceTitleBarMenus();
      enhanceTabBar();
      enhanceMainToolbar();
      enhanceLeftSidebar();
      enhanceRightSidebar();
      enhanceHomeScreen();
      enhanceToolsHub();
      updateStatusBar();
    } finally {
      isEnhancingDom = false;
    }
  }, 80);
}

function bootShellRedesign() {
  mountIconSprite();
  if (window.__pdfporiInitialSettings && typeof window.__pdfporiInitialSettings === "object") {
    applyAppearance(window.__pdfporiInitialSettings);
  }
  installGlobalShortcuts();

  if (systemColorMq && systemColorMq.addEventListener) {
    systemColorMq.addEventListener("change", () => {
      if (currentAppearance.theme === "system") applyAppearance();
    });
  }
  if (forcedColorsMq && forcedColorsMq.addEventListener) {
    forcedColorsMq.addEventListener("change", () => {
      if (currentAppearance.theme === "system") applyAppearance();
    });
  }

  window.addEventListener("pdfpori-ocr-status", (ev) => {
    if (ev && ev.detail) {
      lastOcrInfo = { ...lastOcrInfo, ...ev.detail };
      updateStatusBar();
    }
  });

  // Expose hooks cleanly for index-11jbxaY0.js & debugging
  window.__pdfporiApplyAppearance = applyAppearance;
  window.__pdfporiOpenSettingsDialog = openSettingsDialog;
  window.__pdfporiUI = {
    applyAppearance,
    openSettingsDialog,
    openCommandPalette,
    openShortcutsDialog,
    openToolbarCustomizer,
    openOnboardingTour,
    getAppearance: () => ({ ...currentAppearance }),
  };

  // Wait until window.qt mounts
  const waitQt = () => {
    const qt = getQt();
    if (!qt) { setTimeout(waitQt, 40); return; }

    wrapFriendlyToasts();
    const initSettings = qt.getState().settings || {};
    applyAppearance(initSettings);

    // Fetch authoritative settings from Rust store once
    if (window.electronAPI && window.electronAPI.getSettings) {
      window.electronAPI.getSettings().then((s) => {
        if (s && typeof s === "object") {
          applyAppearance(s);
          // Show skippable 3-step onboarding once on first run (never during perf-bench)
          if (!s.onboardingCompleted && !window.__pdfporiPerfBench) {
            setTimeout(() => openOnboardingTour(false), 650);
          }
        }
      }).catch(() => {});
    }

    let prevTool = qt.getState().activeTool;
    let prevSettingsModal = false;

    qt.subscribe((state) => {
      if (state.showSettingsModal && !prevSettingsModal) {
        prevSettingsModal = true;
        openSettingsDialog("appearance");
      } else if (!state.showSettingsModal) {
        prevSettingsModal = false;
      }

      if (state.activeTool !== prevTool) {
        prevTool = state.activeTool;
        if (prevTool === "editText" || prevTool === "pageEdit") {
          showFirstUseTip("editText", "Edit PDF text", "Click any text block on the page to edit it in place. Press Esc to cancel or click outside to apply.");
        } else if (prevTool === "redact") {
          showFirstUseTip("redact", "Redact content", "Drag a box over sensitive content to black it out permanently when you save.");
        } else if (prevTool === "signature") {
          showFirstUseTip("signature", "Place signature", "Click anywhere on the document page to stamp your signature, then drag corners to resize.");
        }
      }
      scheduleDomEnhancements();
    });

    // Observe structural screen changes only (ignore internal DOM writes & canvas/menu nodes)
    const root = document.getElementById("root");
    if (root) {
      const obs = new MutationObserver((mutations) => {
        if (isEnhancingDom) return;
        for (const m of mutations) {
          const tgt = m.target;
          if (tgt && tgt.closest && (tgt.closest(".pf-page-host") || tgt.closest("#pf-status-bar") || tgt.closest("[data-acrobat-contextmenu]") || tgt.closest("#pdfpori-tooltip"))) {
            continue;
          }
          scheduleDomEnhancements();
          break;
        }
      });
      obs.observe(root, { childList: true, subtree: true });
    }
    scheduleDomEnhancements();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", waitQt, { once: true });
  } else {
    waitQt();
  }
}

bootShellRedesign();
