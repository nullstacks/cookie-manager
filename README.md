<div align="center">

<img src="icons/128.png" width="96" alt="Cookie Manager logo">

# Cookie Manager

**A full cookie editor for Chrome & Brave — view, add, edit, delete, import & export cookies for the current site.**

![Chrome / Brave MV3](https://img.shields.io/badge/Chrome%20%2F%20Brave-MV3-0071e3?logo=googlechrome&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-2f7d55.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/nullstacks/cookie-manager?display_name=tag&sort=semver)](https://github.com/nullstacks/cookie-manager/releases/latest)
[![No dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](#install)

**[Website](https://cookiemanager.pages.dev/)** · **[Install](#install)** · **[Features](#features)** · **[Screenshots](#screenshots)** · **[Releases](https://github.com/nullstacks/cookie-manager/releases)**

</div>

---

Cookie Manager puts the current site's cookies in your browser toolbar. Search by name, value, or domain, copy a value in one click, and expand a cookie to edit it. Import and export are available in three formats.

## Features

- **View cookies for the current site** — live list with search (name, value or domain) and filters: All, Session, Persistent, Secure, HttpOnly, each with a live count
- **Full cookie editing** — name, value, domain, path, expiry (date-time picker), SameSite (None/Lax/Strict) plus Host-only, Session, Secure and HttpOnly flags; renaming or moving a cookie replaces the old one in a single save
- **Add & delete with undo** — one-click add pre-filled for the current site; delete one, or delete all with a two-click confirm; every delete carries an Undo in the toast
- **Export three ways** — JSON (full detail, re-importable), header string (`name=value; …`) and Netscape `cookies.txt` for curl / wget / yt-dlp — to the clipboard or as a file
- **Import with auto-detect** — paste JSON, a header string or a Netscape file; the format is detected automatically and invalid lines are skipped
- **Site favicon in the header** — shows the site's own icon when available, falling back to the cookie glyph
- **Theming & behavior** — Auto/Dark/Light theme, six system-style accent colors (blue by default), sort by name / domain / expiry / size, show-domain-on-cards, export-to-clipboard-or-file preference
- **Zero footprint** — no background page, no network requests, MV3, zero dependencies, no build step

## Design

The header shows the active site, cookie count, and icons for Add, Search, and Settings. The filter strip shows five cookie categories with live counts. Select the search icon to reveal a field above the filters. Each row opens its inline editor from the left and keeps Copy on the right. The popup follows your theme setting and grows with its content up to 600 px. See [product and design notes](PRODUCT.md) and [icon licenses](THIRD_PARTY_LICENSES.md).

## Screenshots

| Cookie list in light mode | Inline editor in dark mode | Appearance settings |
|:---:|:---:|:---:|
| <img src="docs/media/cookie-list-light.png" alt="Cookie list in light mode with three toolbar icons and filter counts" width="300"> | <img src="docs/media/cookie-editor-dark.png" alt="Dark mode cookie editor with name, value, advanced options, and save controls" width="300"> | <img src="docs/media/cookie-settings-dark.png" alt="Dark mode settings with theme, accent, sort, and export controls" width="300"> |

[Watch the original launch video](docs/media/launch.mp4)

## Install

Works in Chrome and Brave (Manifest V3). No build step, no dependencies.

```bash
git clone https://github.com/nullstacks/cookie-manager.git
```

Then open `chrome://extensions` (or `brave://extensions`) → enable **Developer mode** → **Load unpacked** → select the cloned folder.

Prefer a zip? Download the `.zip` attached to the [latest release](https://github.com/nullstacks/cookie-manager/releases/latest), unzip, and load that folder instead.

> 📖 Full walkthrough — including updating, uninstalling and troubleshooting: **[INSTALL.md](INSTALL.md)**

## How it works

| | |
|---|---|
| **Reading & writing** | Everything goes through the browser's own `chrome.cookies` API for the active tab's site — the popup itself never touches the network. Changes apply immediately, including HttpOnly cookies you can't touch from page JavaScript. |
| **Export** | JSON keeps full detail (domain, path, SameSite, flags, store) and re-imports losslessly; the header string is what you paste into `curl -H`; Netscape is the standard `cookies.txt` format understood by curl, wget and yt-dlp. |
| **Import** | Paste any of the three formats — detection is automatic (JSON → header → Netscape). Missing fields are defaulted sanely: domain = current site, expiry = +1 year for header cookies. |
| **Safety nets** | Deletes are restorable via Undo; "Delete all" asks for a second click; name and expiry are validated before the browser sees them, and rejections surface a readable message instead of a silent failure. |

## Privacy

- Everything (cookies you view, your settings) stays **local** in your browser — the extension makes **no network requests at all**
- No analytics, no trackers, no telemetry
- Uses only the `cookies`, `clipboardWrite` and `storage` browser APIs; `<all_urls>` host access exists only so the cookies API can read and write per-site, never to fetch anything *(site favicons shown in the header are fetched by the browser itself from the site's favicon URL — same as Chrome's own tab UI — and are never stored or sent anywhere)*
- Nothing is stored beyond your own preferences in `chrome.storage.local`

## Contributing

Issues and PRs welcome — [open an issue](https://github.com/nullstacks/cookie-manager/issues) or fork and send a pull request. For bugs, include your Chrome/Brave version and the site or cookie that misbehaves.

## License

[MIT](LICENSE) © [Nullstacks](https://github.com/nullstacks)
