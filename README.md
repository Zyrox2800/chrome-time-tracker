# Time Tracker Pro

[![Extension checks](https://github.com/Zyrox2800/chrome-time-tracker/actions/workflows/checks.yml/badge.svg)](https://github.com/Zyrox2800/chrome-time-tracker/actions/workflows/checks.yml)

A Manifest V3 Chrome extension for tracking active website time, viewing productivity categories, managing goals and exploring focus-session features.

## Install
1. Download the repository ZIP and extract it.
2. Visit `chrome://extensions` in Chrome 120 or later.
3. Enable Developer mode and select Load unpacked.
4. Select the folder containing manifest.json.
5. Pin the extension from Chrome's extensions menu.

## Tracking
- Tracks HTTP and HTTPS hostnames in the focused normal browser window.
- Pauses for browser idle/locked state, unfocused windows and incognito tabs.
- Uses Chrome alarms and persistent checkpoints rather than service-worker timers.
- Uses exact hostname or subdomain matching for built-in productivity categories.
- Keeps existing cumulative totals; old aggregated hostnames cannot be reconstructed.
- Limits a checkpoint to 90 seconds to avoid counting long sleep gaps. Short timing errors remain possible.
- Pause, reset and refresh communicate with the background worker.

## Privacy and limitations
Browsing totals, preferences, goals and achievements are stored in chrome.storage.local. No browsing history is uploaded by the tracker. Popup icon styles currently use a third-party CDN. No account is needed. Local JSON and CSV exports are available; PDF reports, sharing and account authentication are not implemented. The focus timer currently runs only while the popup remains open. Historical daily/weekly charts and configurable classifications are not implemented. Dashboard totals are cumulative, not a daily report.

See [PRIVACY.md](PRIVACY.md).

Custom clock icons are included in 16, 48 and 128 pixel sizes.

## Development
Run `node --test tests/tracking.test.mjs` with Node.js 20+. CI also checks JavaScript syntax. For manual testing, load the extension, switch tabs/windows, pause/resume, wait for idle, reopen the popup and reset data. Do not reset if you want to keep existing totals.

## Files
- manifest.json: extension configuration
- background.js: serialized tracking events and storage
- tracking-core.mjs: pure tracking helpers
- popup.html / popup.js / style.css: dashboard
- tests/: regression tests

Made by Zyrox2800.
