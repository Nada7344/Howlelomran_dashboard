import { BASE_URL } from "../../config/config.service.js";
import { buildSitemapXml } from "./sitemap.builder.js";
import { getSitemapEntries } from "./sitemap.service.js";

export const sitemapHandler = async (req, res, next) => {
    try {
        const entries = await getSitemapEntries();
        res.type("application/xml").send(buildSitemapXml(entries, BASE_URL));
    } catch (error) { next(error); }
};
