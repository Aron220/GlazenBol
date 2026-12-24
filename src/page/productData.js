/* Runs in bol.com's own page context ("world": "MAIN"), not the isolated
   content-script world, because that is the only place the router's data is
   readable.

   bol's site is a React Router app. Every search and category page arrives
   with its data as structured objects in window.__reactRouterDataRouter: per
   product the seller (bestSellingOffer.retailer, id "0" is bol itself) and the
   brand (relatedParties, role BRAND). That is what bol renders the
   "Verkoop door …" and brand texts from, so reading it is sturdier than
   parsing those texts back out of the page.

   This script only reads. It publishes a compact productId → {seller,
   sellerId, brand} table as a JSON attribute on <html> and fires
   "glazenbol:products" so the content scripts rescan. Product pages are
   skipped on purpose: their variant pickers link to other products, and a
   listing filter must never act on those.

   Sponsored status is NOT published: the same product can appear on one page
   both as an ad and organically, so it is a property of the placement, not
   the product. Sponsored detection stays on bol's ad icon. */
(() => {
    const ATTR = "data-glazenbol-products";
    const EVENT = "glazenbol:products";
    const LISTING_ROUTES = ["routes/search/", "routes/browse/"];
    const MAX_ATTACH_ATTEMPTS = 60;
    const ATTACH_INTERVAL = 250;

    let lastLoaderData = null;

    const brandOf = (product) => {
        const parties = Array.isArray(product.relatedParties) ? product.relatedParties : [];
        const brand = parties.find((rel) => rel && rel.role === "BRAND" && rel.party && rel.party.name);
        return brand ? String(brand.party.name).trim() : null;
    };

    const sellerOf = (product) => {
        const offer = product.bestSellingOffer;
        const retailer = offer && offer.retailer;
        if (!retailer || retailer.id == null) return null;
        return { id: String(retailer.id), name: String(retailer.name || "").trim() };
    };

    const collect = (loaderData) => {
        const table = {};
        const conflicted = new Set();
        const seen = new WeakSet();

        const add = (product) => {
            const seller = sellerOf(product);
            const entry = {
                seller: seller ? seller.name : null,
                sellerId: seller ? seller.id : null,
                brand: brandOf(product),
            };
            // Some product references carry no offer or brand (e.g. items
            // without a current offer). They tell us nothing.
            if (!entry.sellerId && !entry.brand) return;
            const previous = table[product.id];
            if (!previous) {
                table[product.id] = entry;
                return;
            }
            // Same product listed twice with different facts: trust neither,
            // the content script falls back to reading the page for it. A
            // field one copy lacks is filled in, not a conflict.
            const clash = (a, b) => a != null && b != null && a !== b;
            if (clash(previous.sellerId, entry.sellerId) || clash(previous.brand, entry.brand)) {
                conflicted.add(product.id);
                return;
            }
            if (previous.sellerId == null && entry.sellerId != null) {
                previous.sellerId = entry.sellerId;
                previous.seller = entry.seller;
            }
            if (previous.brand == null) previous.brand = entry.brand;
        };

        const walk = (node) => {
            if (!node || typeof node !== "object" || seen.has(node)) return;
            seen.add(node);
            if (node.__typename === "Product" && node.id && ("bestSellingOffer" in node || "relatedParties" in node)) {
                add(node);
            }
            for (const key in node) walk(node[key]);
        };

        Object.keys(loaderData || {}).forEach((route) => {
            if (LISTING_ROUTES.some((prefix) => route.startsWith(prefix))) walk(loaderData[route]);
        });
        conflicted.forEach((id) => { delete table[id]; });
        return table;
    };

    const publish = (state) => {
        const loaderData = state && state.loaderData;
        if (!loaderData || loaderData === lastLoaderData) return;
        lastLoaderData = loaderData;
        let table = {};
        try {
            table = collect(loaderData);
        } catch (_) {
            table = {};
        }
        document.documentElement.setAttribute(ATTR, JSON.stringify(table));
        document.dispatchEvent(new CustomEvent(EVENT));
    };

    const attach = () => {
        const router = window.__reactRouterDataRouter;
        if (!router || typeof router.subscribe !== "function" || !router.state) return false;
        publish(router.state);
        router.subscribe(publish);
        return true;
    };

    if (attach()) return;
    let attempts = 0;
    const timer = setInterval(() => {
        attempts += 1;
        if (attach() || attempts >= MAX_ATTACH_ATTEMPTS) clearInterval(timer);
    }, ATTACH_INTERVAL);
})();
