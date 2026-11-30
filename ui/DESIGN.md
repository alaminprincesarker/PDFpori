# PDFpori — UI Design System (`ui/DESIGN.md`)

A 100% offline, WCAG AA compliant, zero-overhead design system built for desktop PDF reading, annotation, editing, OCR, and document organization.

---

## 1. Core Principles

1. **Zero Feature Regression**: Visual and usability layer only — scroll, zoom, tabs, tools, annotations, OCR, print, combine, edit, and save work identically.
2. **100% Offline**: Zero external CDNs, remote fonts, or remote images. Uses Windows-native **Segoe UI Variable** with bundled **Noto Sans** and **Noto Sans Bengali** (`src-rust/assets/fonts/`).
3. **60 FPS PDF Canvas**: Never apply CSS `filter`, `backdrop-filter`, or heavy box-shadows over `.pf-page-host` or `<canvas>`. Animations use `transform` and `opacity` only (`100–250 ms`).
4. **Tokens Everywhere**: Every color, font size, spacing, radius, shadow, and duration comes from [`ui/design-tokens.css`](./design-tokens.css) (mirrored in `src-rust/assets/ui/design-tokens.css`). Never hard-code hex values in components.
5. **Plain Language & Progressive Disclosure**: Short verb labels in sentence case (`Open`, `Highlight`, `Export`). One primary action per region; destructive actions use `--error` and confirm or support undo.

---

## 2. Themes & Contrast (WCAG AA)

Supported modes (remembered in Rust `settings.json` + instant `localStorage` cache):
- **Dark** (`data-theme="dark"`, default): Neutral cool-slate elevation surfaces (`#141518` → `#424754`) around a neutral `#1B1C20` PDF canvas surround.
- **Light** (`data-theme="light"`): Clean neutral surfaces (`#FFFFFF` → `#C6CDD9`) around a neutral gray `#D8DCE3` PDF canvas surround so white pages stand out clearly.
- **High Contrast** (`data-theme="high-contrast"`): Pure `#000000` chrome, `#FFFFFF` text (`21:1`), `#66D9FF` accent (`13.3:1`), `#FFEE00` focus ring (`17.9:1`), and `#1A1A1A` PDF surround.
- **Follow Windows** (`theme: "system"`): Tracks `(prefers-color-scheme: light)` and `(forced-colors: active)` automatically.

### Color Token Matrix

| Token | Dark (Default) | Light | High Contrast | Usage |
|---|---|---|---|---|
| `--bg-canvas` | `#1B1C20` | `#D8DCE3` | `#1A1A1A` | PDF document viewport surround |
| `--bg-surface-0` | `#141518` | `#FFFFFF` | `#000000` | Inputs, sunken wells |
| `--bg-surface-1` | `#1D1E23` | `#F4F5F8` | `#000000` | Title bar, sidebar rails, status bar |
| `--bg-surface-2` | `#24262C` | `#ECEEF2` | `#0A0A0A` | Tab bar, main toolbar, side panels |
| `--bg-surface-3` | `#2D3038` | `#E2E5EC` | `#141414` | Cards, active tab, secondary buttons |
| `--bg-surface-4` | `#363A44` | `#D6DBE4` | `#1F1F1F` | Menus, popovers, dialogs, hover |
| `--bg-surface-5` | `#424754` | `#C6CDD9` | `#2B2B2B` | Pressed/active surfaces |
| `--text-primary` | `#F3F5F8` | `#11141A` | `#FFFFFF` | Primary text (>= 10:1) |
| `--text-secondary` | `#C6CCD6` | `#374151` | `#F0F0F0` | Secondary labels (>= 7:1) |
| `--text-muted` | `#A4ACB9` | `#4E5969` | `#D6D6D6` | Helper text, captions (>= 4.9:1) |
| `--border-default` | `#4A505E` | `#B8C0CE` | `#D0D0D0` | Panel & input borders |
| `--border-strong` | `#6E7687` | `#6E788A` | `#FFFFFF` | Interactive outlines (>= 3:1) |
| `--accent` | `#2563EB` | `#1D5CD6` | `#66D9FF` | Primary actions, active tool, selection |
| `--accent-text` | `#7CB3FF` | `#164EC2` | `#7CE0FF` | Accent labels & active icons |
| `--success` / `--success-text` | `#16A34A` / `#5CE092` | `#15803D` / `#146C34` | `#4ADE80` / `#5FF595` | Saved, OCR complete, positive states |
| `--warning` / `--warning-text` | `#D97706` / `#FBC351` | `#B45309` / `#92400E` | `#FACC15` / `#FFE066` | Unsaved, low confidence, cautions |
| `--error` / `--error-text` | `#DC2626` / `#FF8A93` | `#C81E1E` / `#B91C1C` | `#FF6B6B` / `#FF8585` | Errors, destructive actions |

---

## 3. Typography, Spacing & Geometry

- **Font stack**: `--font-sans` (`Segoe UI Variable Text`, `Segoe UI`, `Inter`, `Noto Sans`, `system-ui`); Bangla (`html[lang="bn"]`) automatically uses `--font-bn` (`Noto Sans Bengali`) with `1.55` line height.
- **Scale** (all scaled by `--ui-scale`: `90%`, `100%`, `110%`, `125%`):
  - `--text-xs`: `12px` (minimum UI font size — captions, shortcuts, metadata)
  - `--text-sm`: `13px` (toolbar labels, sidebar lists, menus)
  - `--text-base`: `14px` (default UI body text, form inputs, dialog copy)
  - `--text-lg`: `16px` (dialog & panel headers)
  - `--text-xl`: `20px` (section headings)
  - `--text-2xl`: `24px` (Home / Tools screen titles)
- **Weights**: `400` (`--weight-regular`), `500` (`--weight-medium`), `600` (`--weight-semibold`) only.
- **Spacing (4 px grid)**: `--space-1` (4px), `--space-2` (8px), `--space-3` (12px), `--space-4` (16px), `--space-6` (24px), `--space-8` (32px).
- **Radii**: `--radius-control` (4px), `--radius-panel` (8px), `--radius-card` (12px), `--radius-pill` (9999px).
- **Hit targets & icons**: Toolbar buttons >= `32x32px`, primary actions `40px` height; icons `20px` (toolbar/cards) and `16px` (menus/inline), unified `1.5px` stroke outline SVG sprite (`src-rust/assets/ui/icons.js`).
- **States**: Every interactive control supports `:hover`, `:active`, `:focus-visible` (`2px solid var(--focus-ring)`), `.is-active`/`[aria-pressed="true"]`, `:disabled`, `.is-loading`, and `.is-error`.

---

## 4. Component Library (`src-rust/assets/ui/components.css` & `components.js`)

All 26 reusable components are styled purely via design tokens and exported through `window.PFComponents` (and CSS classes `.pf-*`):

| Category | Components & CSS Classes |
|---|---|
| **Buttons** | `.pf-btn-primary`, `.pf-btn-secondary`, `.pf-btn-ghost`, `.pf-btn-danger`, `.pf-btn-icon`, `.pf-split-btn`, `.pf-toggle-btn` |
| **Selection & Inputs** | `.pf-segmented`, `.pf-select`, `.pf-combobox`, `.pf-input`, `.pf-stepper`, `.pf-slider`, `.pf-checkbox`, `.pf-radio`, `.pf-switch`, `.pf-color-picker` |
| **Navigation & Layout** | `.pf-tabs`, `.pf-side-panel`, `.pf-dialog`, `.pf-context-menu`, `.pf-menu`, `.pf-list-item`, `.pf-tree-item`, `.pf-thumb-card` |
| **Feedback & Status** | `.pf-tooltip`, `.pf-toast`, `.pf-progress`, `.pf-skeleton`, `.pf-badge`, `.pf-empty-state`, `.pf-banner` |

---

## 5. How to Add a New Component or Tool Consistently

### Adding a New UI Component
1. **Use only CSS tokens** from `ui/design-tokens.css` (e.g., `background: var(--bg-surface-3); color: var(--text-primary); border: 1px solid var(--border-default); border-radius: var(--radius-control);`).
2. **Use logical CSS properties** (`padding-inline`, `margin-inline-start`, `inset-inline-end`) so layouts remain RTL-safe and handle longer translated text (e.g. Bangla).
3. **Define all states**: default, hover, active/pressed, `:focus-visible` (`outline: 2px solid var(--focus-ring)`), selected/active, disabled, loading, and error.
4. **Add strings** to `src-rust/assets/ui/strings.js` (`en` and `bn`) instead of hard-coding UI text.
5. **Add a preview example** in [`ui/design-spec-preview.html`](./design-spec-preview.html).

### Adding a New PDF Tool
1. **Register an SVG icon** in `src-rust/assets/ui/icons.js` (24×24 viewBox, `stroke-width="1.5"`, `fill="none"`, `stroke="currentColor"`).
2. **Add strings** (name, short 1-line description, tooltip with shortcut) to `src-rust/assets/ui/strings.js`.
3. **Register in Tools Hub categories** (`View & Annotate`, `Edit`, `Organize`, `Convert & Export`, `Protect`, `OCR`, `Forms`) and in the **Command Palette (`Ctrl+K`)** registry inside `src-rust/assets/ui/shell-redesign.js`.
4. **Use the standard Dialog shell** (`.pf-dialog`): title, optional description, grouped fields with labels above inputs, secondary button on the left of the primary button, `Esc` & `X` close, no clipping at 100–200% DPI.
5. **Keep the PDF canvas untouched**: place tool controls in the Main Toolbar or Right Sidebar rather than floating overlays over text selection.
