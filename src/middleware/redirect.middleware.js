import { findActiveRedirectRules } from "../infrastructure/repositories/redirect.repository.js";
import { getRedirectVersion } from "../common/utils/redirect-cache.util.js";
import { normalizePath } from "../common/utils/url.util.js";

// Active redirect rules, kept in memory. Reloaded when a rule changes (version bump) or after one minute.
const MAX_CACHE_AGE_MS = 60_000;
let cache = { loadedAt: 0, version: -1, rules: new Map() };

const loadRules = async () => {
    const fresh = Date.now() - cache.loadedAt < MAX_CACHE_AGE_MS && cache.version === getRedirectVersion();
    if (fresh) return cache.rules;

    const version = getRedirectVersion();
    const docs = await findActiveRedirectRules();

    cache = {
        loadedAt: Date.now(),
        version,
        rules: new Map(docs.map((doc) => [doc.from, { to: doc.to, statusCode: doc.statusCode }])),
    };
    return cache.rules;
};

const decodePath = (path) => {
    try {
        return decodeURI(path);
    } catch {
        return path;
    }
};

// Sends GET/HEAD requests for an old URL to its new URL (one hop only). The query string is kept.
// If the rules cannot be loaded, the request goes on as normal: a database hiccup must not take the site down.
export const redirectMiddleware = async (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();

    let rules;
    try {
        rules = await loadRules();
    } catch (error) {
        console.error("Redirect rules could not be loaded:", error.message);
        return next();
    }

    const rule = rules.get(normalizePath(decodePath(req.path)));
    if (!rule) return next();

    const queryIndex = req.originalUrl.indexOf("?");
    const query = queryIndex === -1 ? "" : req.originalUrl.slice(queryIndex + 1);

    let target = rule.to;
    if (query) {
        target += (target.includes("?") ? "&" : "?") + query;
    }

    return res.redirect(rule.statusCode, target);
};
