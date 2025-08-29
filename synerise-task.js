/**************************************************************************
 * Recruitment Task for Synerise
 * Candidate: Wojciech Kasprzak
 *
 * Task Description:
 * Prepare a JavaScript script that can be pasted into the browser console 
 * on the homepage of an electronic shop of your choice.
 * 
 * Requirements:
 * 1. Call the Synerise Recommendations API endpoint
 * 2. Render a product recommendation carousel on the homepage
 * 3. Styling requirements:
 **************************************************************************/

(() => {
    /* =================== CONFIGURATION =================== */
    const CONFIG = {
        campaignIdentifier: "Q37Q8PjkRaA4",
        trackerKey: "475d32bf-7b0e-4260-9e81-3f0325a21fdf",
        apiBase: "https://api.synerise.com",

        maxItems: 20,
        perViewBreakpoints: [
            { width: 1280, perView: 6 },
            { width: 1024, perView: 5 },
            { width: 900, perView: 4 },
            { width: 700, perView: 3 },
            { width: 480, perView: 2 },
            { width: 0, perView: 1 }
        ],

        title: "Recommended for you",
        useShadowDOM: true,             // Shadow DOM to encapsulate the carousel.           
        hostId: "snrs-reco-carousel"    // Host element ID in the DOM used as a unique container for the carousel.
    };

    /* =================== HELPER FUNCTIONS =================== */

    // Return cookies if they exist in the document.
    const getCookie = (name) => {
        const m = document.cookie.match(new RegExp("(^|;\\s*)" + name + "=([^;]*)"));
        return m ? decodeURIComponent(m[2]) : null;
    };

    // API request parameters
    const buildQuery = () => {
        const params = new URLSearchParams();
        params.set("token", CONFIG.trackerKey);
        const uuid = getCookie("_snrs_uuid");
        if (uuid) params.set("clientUUID", uuid);
        params.set("campaignIdentifier", CONFIG.campaignIdentifier);
        return params.toString();
    };

    // Fallback endpoint is included here as an assumption for demonstration purposes.
    // It was not provided in the task or documentation, but I defined it as a backup.
    const primaryEndpoint = `${CONFIG.apiBase}/recommendations/v2/recommend/campaigns/${encodeURIComponent(CONFIG.campaignIdentifier)}?${buildQuery()}`;
    const fallbackEndpoint = `${CONFIG.apiBase}/recommendations/v2/recommend/campaigns/${encodeURIComponent(CONFIG.campaignIdentifier)}?${buildQuery()}`;



    // fetchRecommendations: an asynchronous function that attempts to fetch data
    // from the primaryEndpoint. If the request fails, it automatically falls back
    // to the fallbackEndpoint (defined for demonstration purposes).
    // The function returns the parsed JSON response or throws an error if both requests fail.
    const fetchRecommendations = async () => {
        try {
            const res = await fetch(primaryEndpoint, { credentials: "include" });
            if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
            return await res.json();
        } catch (e) {
            console.warn("[Synerise] Primary endpoint failed, trying fallback…", e);
            const res = await fetch(fallbackEndpoint, { credentials: "include" });
            if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
            return await res.json();
        }
    };

    /* =================== HOST ELEMENT =================== */

    // Check if the carousel already exists in the DOM.
    if (document.getElementById(CONFIG.hostId)) return;

    const host = document.createElement("div");
    host.id = CONFIG.hostId;
    const insertionPoint = document.querySelector("main") || document.body;
    insertionPoint.insertBefore(host, insertionPoint.firstChild);

    const root = CONFIG.useShadowDOM ? host.attachShadow({ mode: "open" }) : host; //shadow DOM

    /* =================== DETECT PAGE THEME =================== */
    const detectTheme = () => {
        const body = getComputedStyle(document.body);
        const firstLink = document.querySelector("a");
        const linkColor = firstLink ? getComputedStyle(firstLink).color : null;
        return {
            text: body.color || "#222",
            bg: body.backgroundColor || "#fff",
            primary: linkColor || "#0a84ff"
        };
    };
    const THEME = detectTheme();

    /* =================== STYLES =================== */
    const style = document.createElement("style");
    style.textContent = `
        :host {
            all: initial;
            display: block;
        }

        .snrs-wrap {
            --snrs-bg: ${THEME.bg};
            --snrs-text: ${THEME.text};
            --snrs-primary: ${THEME.primary};
            --snrs-radius: 5px;
            --snrs-gap: 12px;
            --snrs-card-bg: #fff;
            --snrs-border: rgba(0,0,0,.08);
            --snrs-shadow: 0 6px 24px rgba(0,0,0,.08);
            font-family: ${getComputedStyle(document.body).fontFamily || "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"};
            color: var(--snrs-text);
            margin: 16px auto;
            max-width: min(1200px, 95vw);
        }

        .snrs-box {
            background: var(--snrs-bg);
            border: 1px solid var(--snrs-border);
            border-radius: var(--snrs-radius);
            box-shadow: var(--snrs-shadow);
            padding: 10px 12px 6px;
        }

        .snrs-head {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;
        }

        .snrs-title {
            margin: 0;
            font-size: clamp(16px, 2.2vw, 20px);
            font-weight: 650;
        }

        .snrs-actions {
            display: flex;
            gap: 6px;
            align-items: center;
        }

        .snrs-btn, .snrs-close {
            border: 1px solid var(--snrs-border);
            background: #fff;
            border-radius: 999px;
            padding: 6px 10px;
            cursor: pointer;
            font-size: 13px;
        }

        .snrs-btn[disabled] {
            opacity: .35;
            cursor: not-allowed;
        }

        .snrs-close {
            background: transparent;
            border: none;
            font-weight: 700;
        }

        .snrs-counter {
            font-size: 12px;
            opacity: .7;
            min-width: 48px;
            text-align: center;
        }

        .snrs-viewport {
            overflow: hidden;
            position: relative;
        }

        .snrs-track {
            display: flex;
            gap: var(--snrs-gap);
            transition: transform .35s ease;
        }

        .snrs-card {
            flex: 0 0 calc((100% - (var(--per-view) - 1) * var(--snrs-gap)) / var(--per-view));
            border: 1px solid var(--snrs-border);
            border-radius: 5px;
            overflow: hidden;
            background: var(--snrs-card-bg);
            display: flex;
            flex-direction: column;
        }

        .snrs-link {
            display: flex;
            flex-direction: column;
            height: 100%;
            text-decoration: none;
            color: inherit;
        }

        .snrs-img {
            aspect-ratio: 1 / 1;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f6f6f6;
        }

        .snrs-img img {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }

        .snrs-ph {
            color: #888;
            font-size: 12px;
        }

        .snrs-body {
            padding: 10px;
            display: flex;
            flex-direction: column;
            flex-grow: 1;
        }

        .snrs-title-sm {
            margin: 0;
            font-size: 14px;
            font-weight: 550;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            margin-bottom: 10px;
        }

        .snrs-price {
            margin-top: auto; /* ensures price is always at the bottom */
            font-weight: 700;
            color: var(--snrs-primary);
            font-size: 14px;
        }

        .snrs-status {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 10px;
            font-size: 14px;
        }

        .snrs-spinner {
            width: 16px;
            height: 16px;
            border: 2px solid #ccc;
            border-top-color: var(--snrs-primary);
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }

        .snrs-viewport, .snrs-track {
            touch-action: pan-y;
            user-select: none;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        `;

    root.appendChild(style);

    /* =================== TEMPLATE =================== */
    const container = document.createElement("section");
    container.className = "snrs-wrap";
    container.innerHTML = `
        <div class="snrs-box" role="region" aria-label="Product Recommendations">
        <div class="snrs-head">
            <h2 class="snrs-title">${CONFIG.title}</h2>
            <div>
            <button class="snrs-btn snrs-prev" aria-label="Previous">◀</button>
            <button class="snrs-btn snrs-next" aria-label="Next">▶</button>
            </div>
        </div>
        <div class="snrs-viewport"><div class="snrs-track"></div></div>
        </div>
    `;
    root.appendChild(container);

    const els = {
        track: container.querySelector(".snrs-track"),
        prev: container.querySelector(".snrs-prev"),
        next: container.querySelector(".snrs-next"),
        viewport: container.querySelector(".snrs-viewport")
    };

    /* =================== RWD =================== */
    const calcPerView = () => {
        const w = window.innerWidth;
        for (const bp of CONFIG.perViewBreakpoints) {
            if (w >= bp.width) return bp.perView;
        }
        return 1;
    };
    const state = { items: [], perView: calcPerView(), pageIndex: 0 };
    els.track.style.setProperty("--per-view", state.perView);

    window.addEventListener("resize", () => {
        const pv = calcPerView();
        if (pv !== state.perView) {
            state.perView = pv;
            state.pageIndex = 0;
            els.track.style.setProperty("--per-view", pv);
            updateTransform();
        }
    });

    /* =================== PRODUCT MAPPING =================== */
    const getImage = (it) => it.imageLink || "";
    const getLink = (it) => it.link || "#";
    const getTitle = (it) => it.title || "Product";
    const getPrice = (it) => {
        const price = it.price?.value ?? it.price ?? 0;
        const sale = it.salePrice?.value ?? it.salePrice;
        return { price, sale };
    };

    const esc = (s) => { const d = document.createElement("div"); d.textContent = String(s); return d.innerHTML; };
    const fmtPrice = (p) => new Intl.NumberFormat(navigator.language || "en-US", { style: "currency", currency: "PLN" }).format(p);

    /* =================== RENDER CARDS =================== */
    const renderItems = () => {
        els.track.innerHTML = "";
        state.items.forEach(it => {
            const title = getTitle(it);
            const link = getLink(it);
            const { price, sale } = getPrice(it);

            const card = document.createElement("article");
            card.className = "snrs-card";
            card.innerHTML = `
                <a class="snrs-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">
                <div class="snrs-img">${getImage(it) ? `<img src="${esc(getImage(it))}" alt="${esc(title)}">` : "No Image"}</div>
                <div class="snrs-body">
                    <h3 class="snrs-title-sm">${esc(title)}</h3>
                    <div class="snrs-price">
                    ${sale && sale < price ? `<span class="old">${fmtPrice(price)}</span>` : ""}
                    <span>${fmtPrice(sale && sale < price ? sale : price)}</span>
                    </div>
                </div>
                </a>
            `;
            els.track.appendChild(card);
        });
        updateTransform();
    };

    /* =================== NAVIGATION & TRANSFORM =================== */
    const updateTransform = () => {
        const maxIndex = Math.max(0, state.items.length - state.perView);
        if (state.pageIndex > maxIndex) state.pageIndex = maxIndex;
        if (state.pageIndex < 0) state.pageIndex = 0;
        els.track.style.transform = `translateX(${-state.pageIndex * (100 / state.perView)}%)`;
        els.prev.disabled = state.pageIndex <= 0;
        els.next.disabled = state.pageIndex >= maxIndex;
    };

    const goPrev = () => { 
        if (state.pageIndex > 0) { 
            state.pageIndex--; 
            updateTransform(); 
        } 
    };
    const goNext = () => { 
        if (state.pageIndex < state.items.length - 1) { 
            state.pageIndex++; 
            updateTransform(); 
        } 
    };

    els.prev.addEventListener("click", goPrev);
    els.next.addEventListener("click", goNext);

    // Touch & swipe
    let startX = null;
    let scrollStart = 0;

    const onTouchStart = (e) => {
        startX = e.touches[0].clientX;
        scrollStart = state.pageIndex;
    };

    const onTouchMove = (e) => {
        if (startX === null) return;
        const x = e.touches[0].clientX;
        const dx = x - startX;
        const threshold = 20;

        if (dx > threshold) {
            goPrev();
            startX = x;
        } else if (dx < -threshold) {
            goNext();
            startX = x;
        }
    };

    const onTouchEnd = () => {
        startX = null;
    };

    els.viewport.addEventListener('touchstart', onTouchStart, { passive: true });
    els.viewport.addEventListener('touchmove', onTouchMove, { passive: true });
    els.viewport.addEventListener('touchend', onTouchEnd);
    els.viewport.addEventListener('touchcancel', onTouchEnd);


    /* =================== INIT =================== */
    (async () => {
        try {
            const json = await fetchRecommendations();
            let items = Array.isArray(json?.data) ? json.data : [];
            if (CONFIG.maxItems > 0) items = items.slice(0, CONFIG.maxItems);
            state.items = items;
            renderItems();
        } catch (err) {
            console.error("[Synerise] Recommendations fetch error:", err);
            els.track.innerHTML = `<span>Failed to load recommendations</span>`;
        }
    })();
})();
