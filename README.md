# GlazenBol Extension

Browser extension for bol.com that injects a collapsible control panel to clean up search results, block sellers/brands, and set a default sort order.

## Features

- Filter sponsored listings, ad blocks, and "merkloos" products.
- Optional filters for "Goede/Duurzame keuze" only and "Verkoop door bol".
- Block specific sellers and brands directly from listings, with a manage view in the panel.
- Default sort preference persisted in extension storage.
- Empty-page toast when filters remove too many results.
- First-run welcome overlay and floating reopen button when the panel is collapsed.

## Structure

- `manifest.json` — one MV3 manifest for both Chrome and Firefox.
- `package.py` — builds the store zip.
- `src/background/index.js` — background script placeholder.
- `src/content/loader.js` — light content script that lazy-loads the real app.
- `src/content/main.js` — bootstraps the injected UI inside a shadow root.
- `src/content/filters/` — DOM filters (sponsored listings, ads, merkloos, Goede Keuze, verkoop door bol, seller/brand blocking).
- `src/content/ui/` — panel, floating button, welcome overlay, empty-page toast.
- `src/content/state/` — stores for toggles, blocked sellers, blocked brands.
- `src/content/utils/` — DOM helpers, storage wrapper, seller/sponsored detection and `domWatcher.js` (one shared MutationObserver that ignores GlazenBol's own changes).
- `src/content/styles/panel.css` — isolated styles for the injected panel.
- `src/shared/constants.js` — toggle metadata, storage keys, default sort options.

## Running

Firefox
1) Open `about:debugging#/runtime/this-firefox` and click **Load Temporary Add-on**.
2) Select `manifest.json` in this folder.

Chrome
1) Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**.
2) Select this folder.

## Builds

Run `python3 package.py`. It writes `glazenbol-<version>.zip` with `manifest.json` at the root. Upload that same zip to both the Chrome Web Store and AMO.

## Next steps

- Extend filter coverage as bol.com layout changes.
- Add release automation for the Chrome Web Store and AMO.

