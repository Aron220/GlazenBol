(() => {
    /* bol.com ships a complete dark token theme behind html[data-theme="dark"]
       (root-*.css on assets.s-bol.com), built for a theme switcher they only
       show to an A/B experiment group. Their server writes data-theme only for
       that group, so we set it ourselves; dark-mode.css then patches the few
       tokens their dark set leaves light.

       html.bf-dark-mode stays alongside it: GlazenBol's own injected UI
       (block buttons, inverse facet mode) keys its dark styles off that class. */
    const DARK_MODE_KEY = "glazenBolDarkMode";
    const EARLY_KEY = "glazenbol:darkMode";
    const DARK_CLASS = "bf-dark-mode";
    const THEME_ATTR = "data-theme";

    const runtime = (typeof browser !== "undefined" && browser.runtime)
        ? browser.runtime
        : (typeof chrome !== "undefined" && chrome.runtime ? chrome.runtime : null);
    const storageApi = (typeof browser !== "undefined" && browser.storage)
        ? browser.storage
        : (typeof chrome !== "undefined" && chrome.storage ? chrome.storage : null);

    let enabled = false;
    // What bol's server rendered, per <html> element, so turning dark mode off
    // restores it (experiment users may have "light" or "system").
    const nativeTheme = new WeakMap();

    const injectStyle = () => {
        if (!runtime || typeof runtime.getURL !== "function") return;
        const href = runtime.getURL("src/content/styles/dark-mode.css");
        if (document.querySelector(`link[href="${href}"]`)) return;
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        (document.head || document.documentElement).appendChild(link);
    };

    const sync = () => {
        const html = document.documentElement;
        if (!html) return;
        if (!nativeTheme.has(html)) nativeTheme.set(html, html.getAttribute(THEME_ATTR));

        if (enabled) {
            if (!html.classList.contains(DARK_CLASS)) html.classList.add(DARK_CLASS);
            if (html.getAttribute(THEME_ATTR) !== "dark") html.setAttribute(THEME_ATTR, "dark");
            injectStyle();
            return;
        }

        if (html.classList.contains(DARK_CLASS)) html.classList.remove(DARK_CLASS);
        const original = nativeTheme.get(html);
        if (html.getAttribute(THEME_ATTR) === "dark" && original !== "dark") {
            if (original == null) html.removeAttribute(THEME_ATTR);
            else html.setAttribute(THEME_ATTR, original);
        }
    };

    const setEnabled = (value) => {
        enabled = Boolean(value);
        try {
            localStorage.setItem(EARLY_KEY, enabled ? "1" : "0");
        } catch (_) { /* storage blocked: we only lose the early apply */ }
        sync();
    };

    // 1. Apply the last known choice synchronously, before first paint.
    try {
        enabled = localStorage.getItem(EARLY_KEY) === "1";
    } catch (_) { /* ignore */ }

    // 2. Keep it applied. React hydrates <html> with its own data-theme, and
    //    early in the load the <html> element itself is replaced (bol's bot
    //    protection rewrites the document), so an observer on the first <html>
    //    alone goes deaf. Watch the document for a new root and re-attach.
    let watchedHtml = null;
    const htmlObserver = new MutationObserver(sync);
    const watchRoot = () => {
        const html = document.documentElement;
        if (html && html !== watchedHtml) {
            watchedHtml = html;
            htmlObserver.disconnect();
            htmlObserver.observe(html, { attributes: true, attributeFilter: [THEME_ATTR, "class"] });
        }
        sync();
    };
    new MutationObserver(watchRoot).observe(document, { childList: true });
    watchRoot();
    document.addEventListener("DOMContentLoaded", watchRoot);
    document.addEventListener("readystatechange", watchRoot);
    window.addEventListener("load", watchRoot);

    // 3. The extension setting is the source of truth.
    if (!storageApi || !storageApi.sync) return;
    const onResult = (result) => setEnabled(result && result[DARK_MODE_KEY]);
    if (typeof browser !== "undefined" && browser.storage && browser.storage.sync) {
        browser.storage.sync.get(DARK_MODE_KEY).then(onResult);
    } else {
        chrome.storage.sync.get(DARK_MODE_KEY, onResult);
    }

    if (storageApi.onChanged) {
        storageApi.onChanged.addListener((changes, area) => {
            if ((area === "sync" || area === "local") && changes[DARK_MODE_KEY]) {
                setEnabled(changes[DARK_MODE_KEY].newValue);
            }
        });
    }
})();
