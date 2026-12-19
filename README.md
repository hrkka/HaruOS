# HaruOs

**A local-first Personal Operating System for macOS & Web** — combining live state telemetry, structured journaling, weekly system reviews, a cross-module Pomodoro timer, and a WYSIWYG Markdown / LaTeX / Table / Image notes workspace.

Built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **TipTap (ProseMirror)**, **KaTeX**, and a zero-Electron **native Swift `WKWebView` macOS app** that persists all data and pasted images locally on disk with zero cloud dependencies.

> **Download for macOS (Apple Silicon & Intel, ~2 MB):** [Latest Universal DMG Release (`v1.0.0`)](https://github.com/hrkka/HaruOS/releases/latest)

---

## Screenshots

### Haru Notes — WYSIWYG Editor with Offline KaTeX LaTeX Math, Interactive Tables & Checklists (Dark Mode)
![Haru Notes WYSIWYG with LaTeX Math and Tables](docs/screenshots/03-notes-latex-table-dark.png)

| Live Split View (Visual + Markdown — Light Mode) | State Telemetry Check-in (Dark Mode) |
| --- | --- |
| ![Haru Notes Split View](docs/screenshots/04-notes-split-light.png) | ![State Telemetry Dashboard](docs/screenshots/01-state-telemetry-dark.png) |

| Diary & Life Telemetry Dashboard (Light Mode) | Weekly Review Engine (Light Mode) |
| --- | --- |
| ![Diary Dashboard](docs/screenshots/02-diary-dashboard-light.png) | ![Weekly Review Engine](docs/screenshots/05-weekly-review-light.png) |

---

## Key Features

### 1. Four Integrated Modules
- **State Telemetry (`StateModule`)** — Fast 10–30 second check-ins tracking cognitive state, energy, needs, and historical patterns on a live timeline.
- **Diary & Life Telemetry (`DiaryModule`)** — Morning/evening check-ins with quick, normal, and deep writing modes, configurable custom metrics, a low-friction Captures Inbox (`⌘⇧C`), and history timeline.
- **Weekly Review Engine (`ReviewModule`)** — Automated weekly telemetry synthesis comparing habits, movement, sleep, and mental noise, plus structured Markdown/JSON exports for AI-assisted reflection.
- **Haru Notes (`Editor`)** — Apple Notes / Notion-style rich workspace featuring:
  - **Live WYSIWYG + Split + Markdown Source modes** (`⌘\` split, `⌘⇧M` source)
  - **Full keyboard shortcuts** (`⌘B`, `⌘I`, `⌘U`, `⌘⇧X`, `⌘E`, `⌘K`, `⌘1–3`, `⌘⇧7–9`, `⌘⇧T`, `⌘⇧E`) with undo/redo
  - **Smart clipboard conversion** — paste raw Markdown, LaTeX, or rich HTML from ChatGPT, Notion, Google Docs, or spreadsheets cleanly without breaking Light/Dark mode
  - **Offline LaTeX Math (KaTeX)** — inline `$...$` / `\(...\)` and display `$$...$$` / `\[...\]` equations, click-to-edit popovers, live preview, and quick LaTeX snippet chips
  - **Local image pasting & drag-and-drop** — saved permanently to `~/Documents/HaruOsData/images/` in the macOS app (or IndexedDB in browsers) with click-to-zoom lightbox
  - **Interactive tables** — 6×6 visual grid picker, `Tab` cell navigation, and contextual add/remove row & column tools
  - Nested folders, pinned notes, instant search, and JSON import/export

### 2. Cross-Page Pomodoro Timer
- Runs continuously across all 4 modules (`⌘⇧P`), with customizable focus/break intervals, session tagging by life area, native Popover API controls, optional pinned floating mini-timer, and completion alerts.

### 3. Multilingual & Local Accounts
- Complete **4-language localization**: **English (`EN`)**, **Spanish (`ES`)**, **Russian (`RU`)**, and **Simplified Chinese (`ZH`)** across all views, dates, and dynamic defaults.
- Local-only account creation & onboarding wizard for language, measurement system (metric/imperial), time format (12h/24h), theme (high-contrast Light & OLED Dark), and Pomodoro defaults.

### 4. Native macOS App (No Electron)
- Custom Swift / AppKit / `WKWebView` wrapper ([`macos-app/HaruOsApp.swift`](macos-app/HaruOsApp.swift)) serving the compiled Vite bundle over a custom `haruos://app/` URL scheme handler.
- Automatic local disk persistence to `~/Documents/HaruOsData/` and `~/Documents/HaruOsData/images/` via `WKScriptMessageHandler`, native macOS Edit menu shortcuts, and synced window theme.

---

## Architecture

```text
HaruOs/
├── Notes/                         # React + TypeScript + Vite web application
│   ├── src/
│   │   ├── components/
│   │   │   ├── Editor.tsx         # Live TipTap WYSIWYG / Split / Markdown editor
│   │   │   ├── editor/            # Custom HaruImage & KaTeX HaruMath extensions
│   │   │   ├── state/             # State Telemetry module
│   │   │   ├── diary/             # Diary, Captures Inbox & System Config module
│   │   │   ├── review/            # Weekly Review & AI Export module
│   │   │   ├── pomodoro/          # Cross-page Pomodoro header & floating widget
│   │   │   └── onboarding/        # Landing page, local auth & setup wizard
│   │   ├── i18n/                  # EN / ES / RU / ZH translations & phrasebook
│   │   ├── services/              # Local storage, IndexedDB image store & review engine
│   │   └── utils/                 # XSS-safe HTML <-> GFM Markdown + LaTeX parser & KaTeX renderer
│   └── package.json
└── macos-app/                     # Native macOS Swift wrapper (WKWebView + Disk Sync)
    ├── HaruOsApp.swift            # AppKit window, custom haruos:// scheme & disk bridge
    ├── generate-icon.swift        # Programmatic macOS .icns app icon generator
    ├── Info.plist
    └── build-macos-app.sh         # One-command build & ad-hoc sign for HaruOs.app
```

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Rich Editor & Math:** TipTap v3 (ProseMirror), KaTeX (bundled offline fonts), custom XSS-safe HTML ↔ GFM Markdown + LaTeX pipeline
- **Desktop Shell:** Swift, AppKit, WebKit (`WKWebView`, `WKURLSchemeHandler`, `WKScriptMessageHandler`)
- **Storage:** 100% local — `~/Documents/HaruOsData/` (macOS app) & `localStorage` / IndexedDB (web)

---

## Getting Started

### Run as a Web App

```bash
cd Notes
npm install
npm run dev
```

### Build the Universal macOS App & DMG (Apple Silicon + Intel)

Requires macOS with Xcode Command Line Tools (`swiftc`, `lipo`, `hdiutil`) and Node.js:

```bash
# Build Universal HaruOs.app (arm64 + x86_64)
bash macos-app/build-macos-app.sh

# Or build the compressed drag-to-Applications Universal DMG
bash macos-app/build-dmg.sh
```

This builds the Vite production bundle, generates the app icon, compiles a Universal Mach-O binary (`arm64` + `x86_64`, macOS 13.0+), ad-hoc signs `HaruOs.app`, and creates `HaruOs-1.0.0-universal.dmg`.

> **First launch note (Gatekeeper):** Because open-source builds are ad-hoc signed rather than Apple-notarized, macOS may ask for confirmation on first launch. Right-click `HaruOs.app` → **Open**, or run `xattr -cr /Applications/HaruOs.app`.

---

## License

MIT — see [LICENSE](LICENSE).
