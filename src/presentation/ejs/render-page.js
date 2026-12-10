import { BASE_URL } from "../../../config/config.service.js";
import { buildSiteSettings } from "../../common/utils/contact.util.js";
import { buildHeadMeta, toAbsoluteUrl } from "../../common/utils/seo.util.js";
import { altAttributes, bilingual, bilingualAttributes, contentAttributes, hasText } from "../../common/utils/bilingual.util.js";

import { DEFAULT_SITE_TITLE, DEFAULT_SITE_TITLE_BI } from "../../common/constants/index.js";

export { DEFAULT_SITE_TITLE };

const NO_TEXT = Object.freeze(bilingual("", ""));
const DEFAULT_OG_IMAGE_PATH = "/images/hero.jpg";

// Renders a page view into the shared layout (views/layouts/main.ejs).
// The page is rendered first, then its HTML is passed to the layout as `body`.
// Errors go to next() so the global error handler takes them.
//
// SEO options (all optional):
//   pageTitle            the page's own name as { ar, en }; the site title template is applied around it
//   seo                  the SEO fields of the document (see toSeoView)
//   noindex              true keeps the page out of search results
//   canonical            false leaves out the canonical link (used by the 404 page)
//   fallbackDescription  text from the page as { ar, en }, used when seo.description is empty
//   fallbackImage        the page's own image, used for social previews when seo.ogImage is empty
//   structuredData       schema.org objects, written as JSON-LD
export const renderPage = (res, next, view, pageData = {}, status = 200) => {
    const {
        pageTitle = NO_TEXT,
        seo = {},
        noindex = false,
        canonical = true,
        fallbackDescription = NO_TEXT,
        fallbackImage = "",
        structuredData = [],
        ...rest
    } = pageData;

    const site = rest.contact?.site || buildSiteSettings(null);
    const head = buildHeadMeta({
        baseUrl: BASE_URL,
        path: res.req?.path || "/",
        siteTitle: DEFAULT_SITE_TITLE_BI,
        site,
        pageTitle,
        seo,
        noindex,
        canonical,
        fallbackDescription,
        fallbackImage,
        defaultImage: toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH, BASE_URL),
        structuredData,
    });

    // bi(), altAttr() and metaAttr() are used by the templates for bilingual text (see bilingual.util.js).
    const data = {
        activeNav: "", bi: bilingualAttributes, altAttr: altAttributes, metaAttr: contentAttributes, hasText,
        ...rest, site, head,
    };

    res.render(view, data, (error, body) => {
        if (error) return next(error);
        res.status(status).render("layouts/main", { ...data, body });
    });
};
