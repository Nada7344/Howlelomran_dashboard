// Builds the sitemap XML from a list of { path, updatedAt } entries. Pure, so it can be tested without a database.
const escapeXml = (value = "") => String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

// A path that appears twice is listed once. lastmod is left out when the date is unknown.
export const buildSitemapXml = (entries = [], baseUrl) => {
    const seen = new Set();
    const body = entries
        .filter(({ path }) => {
            if (seen.has(path)) return false;
            seen.add(path);
            return true;
        })
        .map(({ path, updatedAt }) => {
            const loc = `<loc>${escapeXml(new URL(path, baseUrl).toString())}</loc>`;
            const lastmod = updatedAt ? `<lastmod>${new Date(updatedAt).toISOString()}</lastmod>` : "";
            return `<url>${loc}${lastmod}</url>`;
        })
        .join("");

    return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
};
