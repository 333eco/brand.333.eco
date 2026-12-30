// Site analytics: Cloudflare Web Analytics + HeartBank /api/track beacon.
// No-ops on local hosts so development doesn't emit CORS/network errors.
//
// Byte-identical to the estate's other static-site copies apart from the
// beacon token — deliberately, so a fix lands the same way everywhere. It
// lives in site/public/ rather than the estate's usual static/ because that
// is this repo's publicDir; Vite copies it into dist verbatim, which is why
// it is plain ES5 script with no imports and no build step of its own.
(function () {
    var h = location.hostname;
    if (
        h === "localhost" ||
        h === "127.0.0.1" ||
        h === "::1" ||
        h === "[::1]" ||
        h === "" ||
        h.endsWith(".local") ||
        location.protocol === "file:"
    ) {
        return;
    }

    // Cloudflare Web Analytics. This is 333.eco's token, shared with the
    // subdomain rather than registered as a second site — the beacon reports
    // the hostname it ran on, so brand traffic stays separable inside it.
    var cf = document.createElement("script");
    cf.defer = true;
    cf.src = "https://static.cloudflareinsights.com/beacon.min.js";
    cf.setAttribute(
        "data-cf-beacon",
        '{"token": "70fe80cf011244acb356dcf770603ead"}'
    );
    document.head.appendChild(cf);

    // HeartBank analytics → thonly.org/api/track
    var ENDPOINT = "https://thonly.org/api/track";
    var deviceId;
    try {
        deviceId = localStorage.getItem("ma-device");
        if (!deviceId) {
            deviceId = crypto.randomUUID();
            localStorage.setItem("ma-device", deviceId);
        }
    } catch (e) {
        deviceId = "anon";
    }
    // The founder's own browsers send `admin: true`, so his visits never ring his phone (founder 2026-12-30; /build Default 9;
    // thonly.org project_admin_push_channel). Here login.333.eco's `ma-admin` cookie says so, or one visit to <page>#ma-admin, which marks this browser for this site.
    // One bit, no identity: forging it only silences the forger's own visits.
    var admin = /(?:^|;\s*)ma-admin=1(?:;|$)/.test(document.cookie);
    try {
        if (location.hash === "#ma-admin") {
            localStorage.setItem("ma-admin", "1");
            history.replaceState(history.state, "", location.pathname + location.search);
        }
        if (localStorage.getItem("ma-admin") === "1") admin = true;
    } catch (e) {}
    function post(event, data) {
        try {
            fetch(ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    event: event,
                    data: data,
                    deviceId: deviceId,
                    location: Intl.DateTimeFormat().resolvedOptions().timeZone,
                    // A369: true under automation (navigator.webdriver — /safari's
                    // simulator, a headless crawler). /api/track stores it, the
                    // admin push skips the row and /estate classes it machine.
                    wd: navigator.webdriver === true,
                    admin: admin || undefined // left out for everyone else, so what the privacy page lists stays exact
                }),
                keepalive: true
            }).catch(function () {});
        } catch (e) {}
    }
    var maView = { path: location.pathname, ref: document.referrer };
    // The utm_source tag alone, on the landing view only (2026-11-22): an AI assistant's app
    // sends no referrer, so ChatGPT tags the links it shows instead. Never the rest of the query.
    if (!window.__maUtmRead) {
        window.__maUtmRead = true;
        try {
            var maUtm = (new URLSearchParams(location.search).get("utm_source") || "")
                .slice(0, 64)
                .replace(/[^\w.:-]/g, "");
            if (maUtm) maView.utm = maUtm;
        } catch (e) {}
    }
    post("page_view", maView);
    document.addEventListener("click", function (e) {
        // A click inside a shadow root is retargeted at the document, so
        // e.target is the HOST element and closest() from it never reaches the
        // anchor — which missed every link in a Lit component, i.e. nearly all
        // of them. composedPath() crosses shadow boundaries; closest() stays as
        // the pre-shadow-DOM fallback.
        var a = null;
        var path = (e.composedPath && e.composedPath()) || [];
        for (var i = 0; i < path.length; i++) {
            if (path[i].nodeType === 1 && path[i].matches("a[href]")) {
                a = path[i];
                break;
            }
        }
        if (!a && e.target.closest) a = e.target.closest("a[href]");
        if (!a) return;
        post("link_click", {
            href: a.href,
            internal: String(a.host === location.host)
        });
    });
})();
