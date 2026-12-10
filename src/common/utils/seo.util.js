// SEO helpers for the public pages. Pure functions: they take plain data and the base URL,
// so they can be tested without a database or a running server.
// Every text here is { ar, en }. The English value is used on the English view, and js/lang.js swaps the
// tags when the visitor picks English (see head.ejs).
import { SEO_DESCRIPTION_RECOMMENDED_LENGTH } from "../constants/index.js";
import { firstBilingual } from "./bilingual.util.js";

export const DEFAULT_LOCALE = "ar_SA";

const EMPTY = Object.freeze({ ar: "", en: "" });
const clean = (value) => String(value ?? "").trim();

// Absolute URL for a path, based on the public site address (BASE_URL from config).
export const toAbsoluteUrl = (path = "/", baseUrl) => new URL(path, baseUrl).toString();

// Shortens text taken from page content (not admin-written text) at a word boundary.
export const truncateText = (value = "", max = SEO_DESCRIPTION_RECOMMENDED_LENGTH) => {
    const text = String(value ?? "").replace(/\s+/g, " ").trim();
    if (text.length <= max) return text;

    const cut = text.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(" ");
    const base = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
    return `${base.replace(/[\s،,.:;-]+$/, "")}…`;
};

// The SEO fields of a document, each as { ar, en }. An empty English value stays empty here:
// buildHeadMeta works out the English fallback (see firstBilingual).
export const toSeoView = (seo) => ({
    title: { ar: clean(seo?.title), en: clean(seo?.titleEn) },
    description: { ar: clean(seo?.description), en: clean(seo?.descriptionEn) },
    keywords: { ar: clean(seo?.keywords), en: clean(seo?.keywordsEn) },
    canonical: seo?.canonical || "",
    noindex: seo?.noindex === true,
    ogTitle: { ar: clean(seo?.ogTitle), en: clean(seo?.ogTitleEn) },
    ogDescription: { ar: clean(seo?.ogDescription), en: clean(seo?.ogDescriptionEn) },
    ogImage: seo?.ogImage || "",
});

// The title of one language. A title the admin typed is used as it is. Otherwise the page name goes into
// the site's title template of that language.
const titleFor = (lang, { pageTitle, seoTitle, template, siteTitle }) => {
    if (seoTitle[lang]) return seoTitle[lang];

    const site = siteTitle[lang];
    const base = clean(pageTitle[lang]);
    if (!base || base === site) return site;

    const pattern = template[lang] && template[lang].includes("%s") ? template[lang] : `%s | ${site}`;
    return pattern.replace("%s", () => base);
};

// The title in both languages. `template` and `siteTitle` are { ar, en }.
export const buildTitle = ({ pageTitle = EMPTY, seoTitle = EMPTY, template = EMPTY, siteTitle }) => ({
    ar: titleFor("ar", { pageTitle, seoTitle, template, siteTitle }),
    en: titleFor("en", { pageTitle, seoTitle, template, siteTitle }),
});

// Escapes JSON for a <script type="application/ld+json"> block, so a value cannot close the tag.
const JSON_LD_ESCAPES = { "<": "\\u003c", ">": "\\u003e", "&": "\\u0026", "\u2028": "\\u2028", "\u2029": "\\u2029" };
export const serializeJsonLd = (data) =>
    JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (char) => JSON_LD_ESCAPES[char]);

// Everything the shared head needs for one page, in both languages. Priority order:
//   title:       seo.title, else page name + site template
//   description: seo.description, else text taken from the page, else the site default
//   image:       seo.ogImage, else the page's own image, else the site default, else the hero image
// Each text uses the English candidate first, and only falls back to Arabic when no English exists at all.
export const buildHeadMeta = ({
    baseUrl,
    path = "/",
    siteTitle,
    site = {},
    pageTitle = EMPTY,
    seo = {},
    noindex = false,
    canonical = true,
    fallbackDescription = EMPTY,
    fallbackImage = "",
    defaultImage = "",
    structuredData = [],
}) => {
    const defaults = site.defaultSeo || {};
    const isNoindex = noindex || seo?.noindex === true;

    const title = buildTitle({ pageTitle, seoTitle: seo?.title || EMPTY, template: defaults.titleTemplate || EMPTY, siteTitle });
    const fallback = { ar: truncateText(fallbackDescription.ar), en: truncateText(fallbackDescription.en) };
    const description = firstBilingual([seo?.description, fallback, defaults.description]);
    const ogSiteName = firstBilingual([{ ar: site.name, en: site.nameEn }, siteTitle]);

    const canonicalUrl = canonical ? seo?.canonical || toAbsoluteUrl(path, baseUrl) : "";
    const image = seo?.ogImage || fallbackImage || defaults.ogImage || defaultImage;
    const ogTitle = firstBilingual([seo?.ogTitle, title]);
    const ogDescription = firstBilingual([seo?.ogDescription, description]);

    return {
        title,
        description,
        keywords: firstBilingual([seo?.keywords, defaults.keywords]),
        robots: isNoindex ? "noindex, follow" : "",
        canonical: canonicalUrl,
        ogType: "website",
        ogTitle,
        ogDescription,
        ogUrl: canonicalUrl,
        ogImage: image,
        ogSiteName,
        ogLocale: DEFAULT_LOCALE,
        twitterCard: image ? "summary_large_image" : "summary",
        jsonLd: structuredData.length ? serializeJsonLd(structuredData) : "",
    };
};
