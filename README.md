# PDFpori (Native Rust Offline Desktop PDF Reader, Editor & OCR)

**Official Download Website**: [https://alaminprincesarker.github.io/PDFpori/](https://alaminprincesarker.github.io/PDFpori/)

PDFpori is a 100% offline native Rust desktop PDF reader, editor, and English/Bangla OCR suite for Windows 10/11 (x64) and macOS, built with `tao`, `wry` (WebView2/WKWebView), `PDFium`, `Tesseract`, `rfd`, and `rust-embed` into a self-contained native executable (`PDFpori.exe` / `PDFpori-Rust.exe`).

## Direct Downloads (v1.4.0)

| Platform | Package | Direct Download |
| :--- | :--- | :--- |
| **Windows 10/11 (x64)** | Installer (Recommended, 27.76 MB) | [Download `PDFpori-Setup-1.4.0-Windows-x64.exe`](https://github.com/alaminprincesarker/PDFpori/raw/main/release/PDFpori-Setup-1.4.0-Windows-x64.exe) |
| **Windows 10/11 (x64)** | Portable ZIP (No Install, 27.06 MB) | [Download `PDFpori-1.4.0-Windows-x64-Portable.zip`](https://github.com/alaminprincesarker/PDFpori/raw/main/release/PDFpori-1.4.0-Windows-x64-Portable.zip) |
| **macOS 11+ (ARM64 / Intel)** | macOS App Bundle & Installer | [Download `PDFpori-1.4.0-macOS-Installer.zip`](https://github.com/alaminprincesarker/PDFpori/raw/main/release/PDFpori-1.4.0-macOS-Installer.zip) |
| **Windows Publisher Cert** | Public Certificate (`.cer`) | [Download `Md-Alamin-PDFpori-Publisher.cer`](https://github.com/alaminprincesarker/PDFpori/raw/main/release/Md-Alamin-PDFpori-Publisher.cer) |

## Software UI & Features

| Dark Mode Document Viewer | Light Mode Document Viewer |
| :---: | :---: |
| ![PDFpori Dark Mode Viewer](docs/screenshots/pdfpori-viewer-dark.png) | ![PDFpori Light Mode Viewer](docs/screenshots/pdfpori-viewer-light.jpg) |

| All-in-One Offline Tools Workspace | Home Screen & 3-Step Offline Guide |
| :---: | :---: |
| ![PDFpori Tools Workspace](docs/screenshots/pdfpori-tools-workspace.jpg) | ![PDFpori Home & Welcome Tour](docs/screenshots/pdfpori-home-welcome.png) |

## Documentation & Requirement Tracking
- [Master Requirements & Change Tracker](REQUIREMENTS.md) — Functional requirements checklist and fast "Where to Edit What" index
- [Architecture & Section Map](docs/ARCHITECTURE_AND_SECTIONS.md) — Rust backend modules, IPC routes, CSS blocks, and UI bundle symbol index
- [Features & Workflows Guide](docs/FEATURES_AND_WORKFLOWS.md) — End-to-end feature flows, shortcuts, fullscreen/scroll lifecycle, and packaging steps

## Pure Rust Project Structure
```
PDF Open and Edit/
├── Cargo.toml                 # Rust package manifest & release optimizations
├── Cargo.lock                 # Locked Rust crate dependencies
├── build.rs                   # Compiles app.rc resources & static WebView2 shim (wv2_shim.c)
├── REQUIREMENTS.md            # Functional requirements matrix & section quick-lookup
├── docs/
│   ├── ARCHITECTURE_AND_SECTIONS.md  # Module, IPC & frontend component map
│   └── FEATURES_AND_WORKFLOWS.md     # End-to-end feature specifications & shortcuts
├── src-rust/
│   ├── main.rs                # Native Rust windowing (tao), WebView2 (wry), drag-drop & custom protocol
│   ├── store.rs               # Native Rust AppData store (%APPDATA%\pdfpori)
│   ├── dialogs.rs             # Native Windows file & printer dialogs (rfd + PowerShell Get-Printer)
│   ├── pdf_engine.rs          # Native Rust binary PDF file reader, writer & CLI arg handler
│   ├── installer.rs           # Native Windows installer, uninstaller, Registry & .pdf icon registration
│   ├── app.rc                 # Win32 icon resources (app icon + PDF document icon)
│   ├── wv2_shim.c             # Static WebView2 loader shim (zero external DLL dependency)
│   ├── WebView2Loader.dll     # Embedded inside the Rust binary via include_bytes!
│   └── assets/                # Embedded UI bundle, PDF worker, CMap & font resources (rust-embed)
└── release/
    ├── PDFpori.exe
    ├── PDFpori-Rust.exe
    ├── PDFpori-Setup-1.4.0-Windows-x64.exe
    ├── Uninstall-PDFpori.exe
    ├── PDFpori-1.4.0-Windows-x64-Portable.zip
    └── PDFpori-1.4.0-macOS-Installer.zip
```

## Build & Run Commands (Pure Rust / Cargo)

### 1. Run in Release Mode
```powershell
cargo run --release
```

### 2. Build Standalone Release Binary
```powershell
cargo build --release
```
The compiled executable is output to `target\release\PDFpori-Rust.exe` and copied to `release\PDFpori.exe`.

---

## Developer & App Publishing Information
- **Application Name**: PDFpori (`com.alamin.pdfpori`)
- **Version**: `1.4.0` (Native Rust Edition)
- **Developer / Publisher**: **Md. Alamin**
- **Contact Email**: `alaminprincesarker@gmail.com`
- **GitHub Repository**: [https://github.com/alaminprincesarker/PDFpori](https://github.com/alaminprincesarker/PDFpori)
- **Website & Downloads**: [https://alaminprincesarker.github.io/PDFpori/](https://alaminprincesarker.github.io/PDFpori/)
- **Releases**: [https://github.com/alaminprincesarker/PDFpori/releases](https://github.com/alaminprincesarker/PDFpori/releases)
- **Runtime Stack**: Native Rust (`tao` + `wry` WebView2/WKWebView), React 18 UI, PDF.js, pdf-lib
- **Privacy & License**: 100% Offline, Zero Cloud Telemetry, MIT Open License
- **Internal Updater**: `Help -> Check for Updates...` supports offline `.exe` upgrades, local/remote manifest checks (`https://alaminprincesarker.github.io/PDFpori/update.json`), installation repair, and clean uninstall (`--uninstall` / `--uninstall-silent`) without Windows PCA compatibility warnings.
