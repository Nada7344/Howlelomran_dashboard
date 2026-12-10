// Helpers for the dashboard's search-result preview and character counters.
// Pure functions (no database, no browser APIs), so they run in the dashboard bundle and in the tests.
// The preview calls buildHeadMeta, the same function the public pages use, so what the preview shows
// is what the page will really send to Google.
import {
    DEFAULT_SITE_TITLE_BI,
    SEO_DESCRIPTION_MIN_LENGTH,
    SEO_DESCRIPTION_RECOMMENDED_LENGTH,
    SEO_TITLE_MIN_LENGTH,
    SEO_TITLE_RECOMMENDED_LENGTH,
} from "../constants/index.js";
import { CUSTOM_PAGE_SECTION_TYPES as CUSTOM_PAGE_SECTION_TYPE_LIST } from "../enums/page.enum.js";
import { slugifyText } from "../../DB/schemas/slug.schema.js";
import { buildHeadMeta, toSeoView } from "./seo.util.js";
import { buildSiteSettings } from "./contact.util.js";
import { bilingual, firstParagraphBi } from "./bilingual.util.js";

const NO_TEXT = Object.freeze({ ar: "", en: "" });

export const SEO_LIMITS = Object.freeze({
    title: { min: SEO_TITLE_MIN_LENGTH, max: SEO_TITLE_RECOMMENDED_LENGTH },
    description: { min: SEO_DESCRIPTION_MIN_LENGTH, max: SEO_DESCRIPTION_RECOMMENDED_LENGTH },
});

// empty: nothing typed (the site falls back to a generated value)
// short: shorter than useful   good: inside the recommended range   long: Google will cut it off
export const measureSeoText = (kind, value = "") => {
    const limits = SEO_LIMITS[kind];
    const length = [...String(value ?? "").trim()].length;
    let status = "good";
    if (length === 0) status = "empty";
    else if (length < limits.min) status = "short";
    else if (length > limits.max) status = "long";
    return { length, status, min: limits.min, max: limits.max };
};

// Sections a custom page (/p/:slug) can show (the same list the public page uses).
const CUSTOM_PAGE_TYPES = new Set(CUSTOM_PAGE_SECTION_TYPE_LIST);

const sortByOrder = (list) => [...list].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

// The first paragraph a custom page would show, in both languages. The site uses it as the description when none is written.
export const firstPageParagraph = (sections = []) => {
    const visible = sortByOrder(sections).filter(
        (section) => section && section.isVisible !== false && CUSTOM_PAGE_TYPES.has(section.type),
    );
    for (const section of visible) {
        const paragraph = firstParagraphBi(section.body, section.bodyEn);
        if (paragraph.ar || paragraph.en) return paragraph;
    }
    return NO_TEXT;
};

// Where each kind of record lives on the public site, and where its fallback description comes from.
// Matches the routes in src/routes/public.routes.js and the controllers that call renderPage.
export const describeRecord = (resourceId, values = {}) => {
    const slug = String(values.slug || "").trim() || slugifyText(values.title || "");
    const pageTitle = bilingual(values.title, values.titleEn);

    if (resourceId === "Page") {
        if (values.pageType === "home") return { path: "/", pageTitle: NO_TEXT, fallbackDescription: NO_TEXT };
        return {
            path: slug ? `/p/${encodeURIComponent(slug)}` : "/p/",
            pageTitle,
            fallbackDescription: firstPageParagraph(values.sections),
        };
    }
    if (resourceId === "Service") {
        return {
            path: slug ? `/services/${encodeURIComponent(slug)}` : "/services/",
            pageTitle,
            fallbackDescription: firstParagraphBi(values.description, values.descriptionEn),
        };
    }
    if (resourceId === "Project") {
        return {
            path: slug ? `/works/${encodeURIComponent(slug)}` : "/works/",
            pageTitle,
            fallbackDescription: firstParagraphBi(values.description, values.descriptionEn),
        };
    }
    return { path: "/", pageTitle, fallbackDescription: NO_TEXT };
};

// "example.com › services › my-service", the way Google writes the address above the title.
export const displayUrl = (absoluteUrl) => {
    try {
        const url = new URL(absoluteUrl);
        const parts = url.pathname.split("/").filter(Boolean).map((part) => decodeURIComponent(part));
        return [url.host, ...parts].join(" › ");
    } catch {
        return absoluteUrl;
    }
};

// What the dashboard shows for one record, in Arabic (the dashboard is in Arabic).
// `site` is the Settings document. The preview uses the same head builder as the public pages.
export const buildSerpPreview = ({ resourceId, values = {}, seo = {}, site = {}, baseUrl }) => {
    const record = describeRecord(resourceId, values);

    const head = buildHeadMeta({
        baseUrl,
        path: record.path,
        siteTitle: DEFAULT_SITE_TITLE_BI,
        site: buildSiteSettings(site),
        pageTitle: record.pageTitle,
        seo: toSeoView(seo),
        fallbackDescription: record.fallbackDescription,
    });

    const titleSource = seo.title || seo.titleEn ? "written" : "generated";
    const descriptionSource = seo.description || seo.descriptionEn
        ? "written"
        : record.fallbackDescription.ar || record.fallbackDescription.en
          ? "page"
          : head.description.ar
            ? "site"
            : "none";

    return {
        title: head.title.ar,
        description: head.description.ar,
        url: head.canonical,
        breadcrumb: displayUrl(head.canonical),
        isNoindex: Boolean(head.robots),
        titleSource,
        descriptionSource,
        title_: measureSeoText("title", head.title.ar),
        description_: measureSeoText("description", head.description.ar),
    };
};
