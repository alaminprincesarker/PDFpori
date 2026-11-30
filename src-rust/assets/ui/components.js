// ============================================================================
// PDFpori — Reusable Component Library (Step 2)
// Pure token-driven DOM components used across Settings, Command Palette,
// Shortcuts Cheat Sheet, Status Bar, Toolbar Customizer, Onboarding, Comments,
// Dialogs, Context Menus, and OCR UI.
// ============================================================================

import { mountIconSprite, iconHtml } from "./icons.js";

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function el(tag, attrs = {}, html = "") {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "className") node.className = v;
    else if (k === "textContent") node.textContent = String(v);
    else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? "" : String(v));
  }
  if (html) node.innerHTML = html;
  return node;
}

export function createButton({
  label = "",
  variant = "secondary", // primary | secondary | ghost | danger | icon
  icon = null,
  iconSize = 16,
  shortcut = "",
  title = "",
  disabled = false,
  pressed = null,
  loading = false,
  size = "md",
  onClick = null,
  attrs = {},
} = {}) {
  mountIconSprite();
  const classes = ["pf-btn", `pf-btn-${variant}`];
  if (size === "sm") classes.push("pf-btn-sm");
  if (pressed) classes.push("is-active");
  if (loading) classes.push("is-loading");
  const tip = title || (label && shortcut ? `${label} (${shortcut})` : label);
  const btn = el("button", {
    type: "button",
    className: classes.join(" "),
    disabled: disabled || loading,
    "aria-pressed": pressed === null ? undefined : String(!!pressed),
    "aria-label": variant === "icon" ? tip : undefined,
    "data-pdfpori-tip": tip || undefined,
    onClick,
    ...attrs,
  });
  let inner = "";
  if (loading) inner += `<span class="pf-spinner" aria-hidden="true"></span>`;
  else if (icon) inner += iconHtml(icon, variant === "icon" ? 20 : iconSize);
  if (label && variant !== "icon") inner += `<span>${esc(label)}</span>`;
  btn.innerHTML = inner;
  return btn;
}

export function createSplitButton({
  label,
  icon = null,
  variant = "secondary",
  onPrimary,
  menuItems = [],
  title = "",
} = {}) {
  mountIconSprite();
  const wrap = el("div", { className: "pf-split-btn" });
  const mainBtn = createButton({ label, icon, variant, title, onClick: onPrimary });
  const dropBtn = createButton({
    variant: variant === "primary" ? "primary" : "secondary",
    icon: "chevron-down",
    iconSize: 16,
    title: `${label} options`,
    attrs: { className: `pf-btn pf-btn-${variant} pf-split-caret`, "aria-haspopup": "menu" },
    onClick: (ev) => {
      ev.stopPropagation();
      const r = wrap.getBoundingClientRect();
      openMenuWithShortcuts({ anchorRect: r, items: menuItems });
    },
  });
  wrap.append(mainBtn, dropBtn);
  return wrap;
}

export function createSegmentedControl({ options = [], value, onChange, ariaLabel = "Options" } = {}) {
  const wrap = el("div", { className: "pf-segmented", role: "radiogroup", "aria-label": ariaLabel });
  const buttons = [];
  const renderActive = (cur) => {
    buttons.forEach(({ btn, opt }) => {
      const act = opt.value === cur;
      btn.classList.toggle("is-active", act);
      btn.setAttribute("aria-checked", String(act));
    });
  };
  for (const opt of options) {
    const btn = el("button", {
      type: "button",
      role: "radio",
      className: "pf-seg-btn",
      onClick: () => {
        renderActive(opt.value);
        onChange && onChange(opt.value);
      },
    });
    btn.innerHTML = (opt.icon ? iconHtml(opt.icon, 16) : "") + `<span>${esc(opt.label)}</span>`;
    buttons.push({ btn, opt });
    wrap.appendChild(btn);
  }
  renderActive(value);
  return wrap;
}

export function createTextInput({ value = "", placeholder = "", type = "text", error = "", onInput, onEnter, attrs = {} } = {}) {
  const wrap = el("div", { className: "pf-field-wrap" });
  const inp = el("input", {
    type,
    className: `pf-input${error ? " is-error" : ""}`,
    value,
    placeholder,
    ...attrs,
  });
  if (onInput) inp.addEventListener("input", () => onInput(inp.value, inp));
  if (onEnter) {
    inp.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") onEnter(inp.value, inp);
    });
  }
  wrap.appendChild(inp);
  if (error) wrap.appendChild(el("div", { className: "pf-field-error", textContent: error }));
  wrap.input = inp;
  return wrap;
}

export function createNumberStepper({ value = 0, min = 0, max = 999, step = 1, unit = "", onChange, ariaLabel = "Number" } = {}) {
  mountIconSprite();
  let cur = Number(value) || 0;
  const wrap = el("div", { className: "pf-stepper" });
  const dec = el("button", { type: "button", className: "pf-stepper-btn", "aria-label": `Decrease ${ariaLabel}` }, iconHtml("minus", 14));
  const inp = el("input", { type: "number", className: "pf-stepper-input", value: cur, min, max, step, "aria-label": ariaLabel });
  const inc = el("button", { type: "button", className: "pf-stepper-btn", "aria-label": `Increase ${ariaLabel}` }, iconHtml("plus", 14));
  const commit = (v) => {
    cur = Math.max(min, Math.min(max, Number(v)));
    if (!Number.isFinite(cur)) cur = min;
    inp.value = String(cur);
    onChange && onChange(cur);
  };
  dec.onclick = () => commit(cur - step);
  inc.onclick = () => commit(cur + step);
  inp.onchange = () => commit(inp.value);
  wrap.append(dec, inp);
  if (unit) wrap.appendChild(el("span", { className: "pf-stepper-unit", textContent: unit }));
  wrap.appendChild(inc);
  return wrap;
}

export function createSlider({ value = 50, min = 0, max = 100, step = 1, suffix = "%", onChange, ariaLabel = "Slider" } = {}) {
  const wrap = el("div", { className: "pf-slider-wrap" });
  const inp = el("input", { type: "range", className: "pf-slider", min, max, step, value, "aria-label": ariaLabel });
  const out = el("span", { className: "pf-slider-val", textContent: `${value}${suffix}` });
  inp.addEventListener("input", () => {
    out.textContent = `${inp.value}${suffix}`;
    onChange && onChange(Number(inp.value));
  });
  wrap.append(inp, out);
  return wrap;
}

export function createSelect({ options = [], value, onChange, ariaLabel = "Select" } = {}) {
  const sel = el("select", { className: "pf-select", "aria-label": ariaLabel });
  for (const o of options) {
    const opt = el("option", { value: o.value, textContent: o.label });
    if (String(o.value) === String(value)) opt.selected = true;
    sel.appendChild(opt);
  }
  sel.addEventListener("change", () => onChange && onChange(sel.value));
  return sel;
}

export function createSearchableCombobox({ options = [], value, placeholder = "Search...", onChange } = {}) {
  mountIconSprite();
  let selected = value;
  const wrap = el("div", { className: "pf-combobox" });
  const btn = el("button", { type: "button", className: "pf-combobox-trigger", "aria-haspopup": "listbox", "aria-expanded": "false" });
  const labelSpan = el("span", { className: "pf-combobox-label" });
  const caret = el("span", {}, iconHtml("chevron-down", 16));
  btn.append(labelSpan, caret);

  const menu = el("div", { className: "pf-combobox-menu", role: "listbox", hidden: true });
  const search = el("input", { type: "text", className: "pf-input pf-combobox-search", placeholder });
  const list = el("div", { className: "pf-combobox-list" });
  menu.append(search, list);

  const syncLabel = () => {
    const found = options.find((o) => String(o.value) === String(selected));
    labelSpan.textContent = found ? found.label : String(selected || "");
  };
  const renderList = (q = "") => {
    const ql = q.trim().toLowerCase();
    const filtered = options.filter((o) => !ql || o.label.toLowerCase().includes(ql) || String(o.value).toLowerCase().includes(ql));
    list.innerHTML = "";
    if (!filtered.length) {
      list.appendChild(el("div", { className: "pf-combobox-empty", textContent: "No matching options" }));
      return;
    }
    for (const o of filtered) {
      const item = el("button", {
        type: "button",
        role: "option",
        className: `pf-combobox-item${String(o.value) === String(selected) ? " is-selected" : ""}`,
        "aria-selected": String(String(o.value) === String(selected)),
      });
      item.innerHTML = `<span>${esc(o.label)}</span>${o.meta ? `<span class="pf-meta">${esc(o.meta)}</span>` : ""}`;
      item.onclick = () => {
        selected = o.value;
        syncLabel();
        menu.hidden = true;
        btn.setAttribute("aria-expanded", "false");
        onChange && onChange(o.value);
      };
      list.appendChild(item);
    }
  };
  syncLabel();
  renderList("");
  btn.onclick = (ev) => {
    ev.stopPropagation();
    const opening = menu.hidden;
    menu.hidden = !opening;
    btn.setAttribute("aria-expanded", String(opening));
    if (opening) {
      search.value = "";
      renderList("");
      setTimeout(() => search.focus(), 10);
    }
  };
  search.oninput = () => renderList(search.value);
  document.addEventListener("click", (ev) => {
    if (!wrap.contains(ev.target)) {
      menu.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
  });
  wrap.append(btn, menu);
  return wrap;
}

export function createSwitch({ checked = false, label = "", description = "", onChange, id } = {}) {
  const uid = id || `pf-sw-${Math.random().toString(36).slice(2, 8)}`;
  const row = el("label", { className: "pf-switch-row", for: uid });
  const textBox = el("span", { className: "pf-switch-text" });
  if (label) textBox.appendChild(el("span", { className: "pf-switch-label", textContent: label }));
  if (description) textBox.appendChild(el("span", { className: "pf-switch-desc", textContent: description }));

  const sw = el("span", { className: "pf-switch" });
  const inp = el("input", { type: "checkbox", id: uid, checked: !!checked, role: "switch" });
  const track = el("span", { className: "pf-switch-track" }, '<span class="pf-switch-thumb"></span>');
  inp.addEventListener("change", () => onChange && onChange(inp.checked));
  sw.append(inp, track);
  row.append(textBox, sw);
  row.input = inp;
  return row;
}

export function createCheckbox({ checked = false, label = "", onChange } = {}) {
  const lbl = el("label", { className: "pf-checkbox" });
  const inp = el("input", { type: "checkbox", checked: !!checked });
  inp.addEventListener("change", () => onChange && onChange(inp.checked));
  lbl.append(inp, el("span", { textContent: label }));
  lbl.input = inp;
  return lbl;
}

export function createRadioGroup({ name, options = [], value, onChange } = {}) {
  const wrap = el("div", { className: "pf-radio-group", role: "radiogroup" });
  for (const o of options) {
    const lbl = el("label", { className: "pf-radio" });
    const inp = el("input", { type: "radio", name, value: o.value, checked: String(o.value) === String(value) });
    inp.addEventListener("change", () => inp.checked && onChange && onChange(o.value));
    lbl.append(inp, el("span", { textContent: o.label }));
    wrap.appendChild(lbl);
  }
  return wrap;
}

const RECENT_COLORS_KEY = "pdfpori_recent_colors";
export function createColorPicker({
  value = "#2563eb",
  swatches = ["#facc15", "#4ade80", "#60a5fa", "#f472b6", "#fb923c", "#ef4444", "#a855f7", "#111827"],
  onChange,
} = {}) {
  let recent = [];
  try {
    recent = JSON.parse(localStorage.getItem(RECENT_COLORS_KEY) || "[]");
    if (!Array.isArray(recent)) recent = [];
  } catch {}
  const wrap = el("div", { className: "pf-color-picker" });
  const swatchRow = el("div", { className: "pf-color-swatches" });
  const recentRow = el("div", { className: "pf-color-recent" });
  const customInp = el("input", { type: "color", className: "pf-color-native", value, "aria-label": "Custom color" });

  const pick = (hex) => {
    value = hex;
    customInp.value = hex;
    recent = [hex, ...recent.filter((c) => c.toLowerCase() !== hex.toLowerCase())].slice(0, 6);
    try { localStorage.setItem(RECENT_COLORS_KEY, JSON.stringify(recent)); } catch {}
    render();
    onChange && onChange(hex);
  };

  const render = () => {
    swatchRow.innerHTML = "";
    for (const hex of swatches) {
      const b = el("button", {
        type: "button",
        className: `pf-color-dot${hex.toLowerCase() === String(value).toLowerCase() ? " is-active" : ""}`,
        style: { backgroundColor: hex },
        "aria-label": `Color ${hex}`,
        "data-pdfpori-tip": hex,
        onClick: () => pick(hex),
      });
      swatchRow.appendChild(b);
    }
    swatchRow.appendChild(customInp);
    recentRow.innerHTML = "";
    if (recent.length) {
      recentRow.appendChild(el("span", { className: "pf-color-recent-lbl", textContent: "Recent:" }));
      for (const hex of recent) {
        recentRow.appendChild(
          el("button", {
            type: "button",
            className: "pf-color-dot pf-color-dot-sm",
            style: { backgroundColor: hex },
            "aria-label": `Recent color ${hex}`,
            onClick: () => pick(hex),
          })
        );
      }
    }
  };
  customInp.onchange = () => pick(customInp.value);
  render();
  wrap.append(swatchRow, recentRow);
  return wrap;
}

export function createBadge(text, tone = "accent") {
  return el("span", { className: `pf-badge pf-badge-${tone}`, textContent: text });
}

export function createProgressBar(percent = 0, indeterminate = false) {
  const wrap = el("div", { className: `pf-progress${indeterminate ? " is-indeterminate" : ""}`, role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round(percent)) });
  const bar = el("div", { className: "pf-progress-fill", style: indeterminate ? {} : { width: `${Math.max(0, Math.min(100, percent))}%` } });
  wrap.appendChild(bar);
  wrap.setProgress = (p) => {
    const v = Math.max(0, Math.min(100, Number(p) || 0));
    wrap.setAttribute("aria-valuenow", String(Math.round(v)));
    bar.style.width = `${v}%`;
  };
  return wrap;
}

export function createSkeleton(width = "100%", height = "14px") {
  return el("div", { className: "pf-skeleton", style: { width, height }, "aria-hidden": "true" });
}

export function createBanner({ tone = "info", title = "", message = "", actionLabel = "", onAction = null, dismissible = false } = {}) {
  mountIconSprite();
  const iconMap = { info: "info", success: "check-circle", warning: "alert-triangle", error: "alert-circle" };
  const node = el("div", { className: `pf-banner pf-banner-${tone}`, role: tone === "error" ? "alert" : "status" });
  node.innerHTML = `<span class="pf-banner-icon">${iconHtml(iconMap[tone] || "info", 18)}</span><div class="pf-banner-copy">${title ? `<div class="pf-banner-title">${esc(title)}</div>` : ""}<div class="pf-banner-msg">${esc(message)}</div></div>`;
  const actions = el("div", { className: "pf-banner-actions" });
  if (actionLabel && onAction) {
    actions.appendChild(createButton({ label: actionLabel, variant: "secondary", size: "sm", onClick: onAction }));
  }
  if (dismissible) {
    actions.appendChild(createButton({ variant: "icon", icon: "x", title: "Dismiss", onClick: () => node.remove() }));
  }
  if (actions.childNodes.length) node.appendChild(actions);
  return node;
}

export function createEmptyState({ icon = "file-pdf", title = "", description = "", actionLabel = "", onAction = null } = {}) {
  mountIconSprite();
  const box = el("div", { className: "pf-empty-state" });
  box.innerHTML = `<div class="pf-empty-icon">${iconHtml(icon, 28)}</div><div class="pf-empty-title">${esc(title)}</div><div class="pf-empty-desc">${esc(description)}</div>`;
  if (actionLabel && onAction) {
    box.appendChild(createButton({ label: actionLabel, variant: "primary", onClick: onAction }));
  }
  return box;
}

/**
 * Standard Dialog Shell (Step 3i):
 * Title, optional description, Esc & X close, primary right + secondary left,
 * never clipped at 100-200% DPI, focus trap & focus restoration.
 */
export function openDialog({
  id = "pf-dialog",
  title = "",
  description = "",
  icon = null,
  width = "560px",
  body = null,
  footerButtons = [], // [{ label, variant, onClick }]
  onClose = null,
  closeOnBackdrop = true,
} = {}) {
  mountIconSprite();
  const existing = document.getElementById(id);
  if (existing) existing.remove();

  const prevFocus = document.activeElement;
  const backdrop = el("div", {
    id,
    className: "pf-dialog-backdrop",
    "data-pdfpori-modal": id,
    "data-pdfpori-managed": "1",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": `${id}-title`,
  });

  const panel = el("div", { className: "pf-dialog-panel", style: { width: `min(${width}, 94vw)` }, tabIndex: "-1" });
  const header = el("div", { className: "pf-dialog-header" });
  const titleWrap = el("div", { className: "pf-dialog-title-wrap" });
  titleWrap.innerHTML = `${icon ? `<span class="pf-dialog-icon">${iconHtml(icon, 20)}</span>` : ""}<div><h2 id="${id}-title" class="pf-dialog-title">${esc(title)}</h2>${description ? `<p class="pf-dialog-desc">${esc(description)}</p>` : ""}</div>`;
  const closeBtn = createButton({ variant: "icon", icon: "x", title: "Close (Esc)", onClick: () => close() });
  header.append(titleWrap, closeBtn);

  const bodyEl = el("div", { className: "pf-dialog-body" });
  if (typeof body === "string") bodyEl.innerHTML = body;
  else if (body instanceof Node) bodyEl.appendChild(body);

  panel.append(header, bodyEl);

  let footerEl = null;
  if (footerButtons && footerButtons.length) {
    footerEl = el("div", { className: "pf-dialog-footer" });
    for (const b of footerButtons) {
      footerEl.appendChild(
        createButton({
          label: b.label,
          variant: b.variant || "secondary",
          icon: b.icon || null,
          disabled: b.disabled,
          onClick: () => b.onClick && b.onClick(api),
        })
      );
    }
    panel.appendChild(footerEl);
  }

  backdrop.appendChild(panel);
  document.body.appendChild(backdrop);

  let closed = false;
  const onKey = (ev) => {
    if (ev.key === "Escape") {
      ev.preventDefault();
      ev.stopPropagation();
      close();
    } else if (ev.key === "Tab") {
      const focusables = Array.from(panel.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    }
  };

  function close() {
    if (closed) return;
    closed = true;
    window.removeEventListener("keydown", onKey, true);
    backdrop.remove();
    onClose && onClose();
    if (prevFocus && typeof prevFocus.focus === "function" && document.contains(prevFocus)) {
      try { prevFocus.focus({ preventScroll: true }); } catch {}
    }
  }

  window.addEventListener("keydown", onKey, true);
  backdrop.addEventListener("mousedown", (ev) => {
    if (closeOnBackdrop && ev.target === backdrop) close();
  });

  requestAnimationFrame(() => {
    const initial = panel.querySelector("[autofocus], input:not([disabled]), select:not([disabled]), button:not([disabled])");
    if (initial) initial.focus({ preventScroll: true });
    else panel.focus({ preventScroll: true });
  });

  const api = { backdrop, panel, bodyEl, footerEl, close };
  return api;
}

let activePfMenuCleanup = null;
export function openMenuWithShortcuts({ anchorRect, x, y, items = [] } = {}) {
  mountIconSprite();
  if (activePfMenuCleanup) {
    activePfMenuCleanup();
    activePfMenuCleanup = null;
  }
  const menu = el("div", { className: "pf-menu", role: "menu" });
  const buttons = [];
  for (const it of items) {
    if (it.separator) {
      menu.appendChild(el("div", { className: "pf-menu-sep", role: "separator" }));
      continue;
    }
    const row = el("button", {
      type: "button",
      role: "menuitem",
      className: `pf-menu-item${it.danger ? " is-danger" : ""}${it.checked ? " is-checked" : ""}`,
      disabled: !!it.disabled,
    });
    row.innerHTML = `<span class="pf-menu-left">${it.icon ? iconHtml(it.icon, 16) : `<span class="pf-menu-spacer"></span>`}<span>${esc(it.label)}</span></span>${it.shortcut ? `<kbd class="pf-kbd">${esc(it.shortcut)}</kbd>` : ""}`;
    row.onclick = () => {
      cleanup();
      it.action && it.action();
    };
    buttons.push(row);
    menu.appendChild(row);
  }
  document.body.appendChild(menu);

  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const mw = menu.offsetWidth || 220;
  const mh = menu.offsetHeight || 200;
  let left = anchorRect ? anchorRect.left : (x || 16);
  let top = anchorRect ? anchorRect.bottom + 4 : (y || 16);
  if (left + mw > vw - 8) left = Math.max(8, vw - mw - 8);
  if (top + mh > vh - 8) top = Math.max(8, (anchorRect ? anchorRect.top : top) - mh - 4);
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;

  let idx = -1;
  const onKey = (ev) => {
    const enabled = buttons.filter((b) => !b.disabled);
    if (ev.key === "Escape") { ev.preventDefault(); cleanup(); }
    else if (ev.key === "ArrowDown" && enabled.length) { ev.preventDefault(); idx = (idx + 1) % enabled.length; enabled[idx].focus(); }
    else if (ev.key === "ArrowUp" && enabled.length) { ev.preventDefault(); idx = (idx - 1 + enabled.length) % enabled.length; enabled[idx].focus(); }
  };
  const onDown = (ev) => { if (!menu.contains(ev.target)) cleanup(); };
  function cleanup() {
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("pointerdown", onDown, true);
    menu.remove();
    activePfMenuCleanup = null;
  }
  activePfMenuCleanup = cleanup;
  setTimeout(() => {
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onDown, true);
  }, 0);
  return { close: cleanup };
}

export const PFComponents = {
  createButton,
  createSplitButton,
  createSegmentedControl,
  createTextInput,
  createNumberStepper,
  createSlider,
  createSelect,
  createSearchableCombobox,
  createSwitch,
  createCheckbox,
  createRadioGroup,
  createColorPicker,
  createBadge,
  createProgressBar,
  createSkeleton,
  createBanner,
  createEmptyState,
  openDialog,
  openMenuWithShortcuts,
};

if (typeof window !== "undefined") {
  window.PFComponents = PFComponents;
}
