// Turns the saved site settings (phones, WhatsApp, map) into the links the pages need.
// Every page builds its links here, so the navbar, footer, floating buttons and contact section agree.

import { bilingual } from "./bilingual.util.js";
import { DEFAULT_FOOTER_ABOUT_BI, DEFAULT_SITE_TITLE_BI } from "../constants/index.js";

export const DEFAULT_QUOTE_MESSAGE = "السلام عليكم، أود طلب سعر لمشروعي";

const digitsOf = (value) => String(value ?? "").replace(/\D/g, "");

// A Saudi number saved as 05XXXXXXXX becomes https://wa.me/9665XXXXXXXX.
// Numbers that are already international (966... or 00966...) are used as they are.
export const phoneToWhatsapp = (phone) => {
    let digits = digitsOf(phone);
    if (!digits) return "";

    if (digits.startsWith("00")) digits = digits.slice(2);
    else if (digits.startsWith("0")) digits = `966${digits.slice(1)}`;

    return `https://wa.me/${digits}`;
};

export const phoneToTel = (phone) => {
    const digits = digitsOf(phone);
    return digits ? `tel:${digits}` : "";
};

// Adds a pre-filled message to a wa.me link.
export const withWhatsappMessage = (baseUrl, message) => {
    if (!baseUrl) return "";
    if (!message) return baseUrl;

    const separator = baseUrl.includes("?") ? "&" : "?";
    return `${baseUrl}${separator}text=${encodeURIComponent(message)}`;
};

// The CSP only lets iframes load from https://www.google.com, so only Google Maps embeds are shown.
const MAP_EMBED_PREFIX = "https://www.google.com/maps/embed";
export const isEmbeddableMap = (url) => String(url ?? "").startsWith(MAP_EMBED_PREFIX);

// Social profiles of the company. The same list is shown to visitors (footer) and sent to search engines
// (the `sameAs` of the structured data), so the two always agree. WhatsApp is not here: it has its own buttons.
const SOCIAL_PROFILES = [
    { key: "facebook", icon: "fab fa-facebook-f", label: bilingual("فيسبوك", "Facebook") },
    { key: "instagram", icon: "fab fa-instagram", label: bilingual("إنستجرام", "Instagram") },
    { key: "tiktok", icon: "fab fa-tiktok", label: bilingual("تيك توك", "TikTok") },
    { key: "youtube", icon: "fab fa-youtube", label: bilingual("يوتيوب", "YouTube") },
    { key: "linkedin", icon: "fab fa-linkedin-in", label: bilingual("لينكدإن", "LinkedIn") },
];

// The settings accept relative links and mailto:, but a social profile is always a full web address.
const isWebUrl = (url) => /^https?:\/\//i.test(url || "");

const buildSocials = (socials = {}) => SOCIAL_PROFILES
    .map(({ key, icon, label }) => ({ key, icon, label, url: socials[key] || "" }))
    .filter((profile) => isWebUrl(profile.url));

// A saved Arabic text with its English twin. When the Arabic text is not set, the built-in default pair is used.
const bilingualOrDefault = (ar, en, fallback) => (String(ar ?? "").trim() ? bilingual(ar, en) : fallback);

// Site-wide settings used by every page head: name, analytics IDs, default SEO and social profiles.
// Missing settings give empty strings, so a database problem does not break the page.
export const buildSiteSettings = (settings) => {
    const source = settings || {};
    const socials = source.socials || {};

    return {
        name: source.companyName || "",
        nameEn: source.companyNameEn || "",
        analytics: {
            gtmId: source.analytics?.gtmId || "",
            gaId: source.analytics?.gaId || "",
            gscVerification: source.analytics?.gscVerification || "",
        },
        defaultSeo: {
            titleTemplate: { ar: source.defaultSeo?.titleTemplate || "", en: source.defaultSeo?.titleTemplateEn || "" },
            description: { ar: source.defaultSeo?.description || "", en: source.defaultSeo?.descriptionEn || "" },
            keywords: { ar: source.defaultSeo?.keywords || "", en: source.defaultSeo?.keywordsEn || "" },
            ogImage: source.defaultSeo?.ogImage || "",
        },
        socialLinks: buildSocials(socials).map((profile) => profile.url),
    };
};

export const buildContact = (settings) => {
    const source = settings || {};

    const phones = (source.phones || [])
        .filter(Boolean)
        .map((phone) => ({
            display: phone,
            tel: phoneToTel(phone),
            whatsapp: phoneToWhatsapp(phone),
        }));

    const primaryPhone = phones[0] || null;
    const whatsapp = source.socials?.whatsapp || primaryPhone?.whatsapp || "";

    return {
        companyName: source.companyName || "",
        companyBi: bilingualOrDefault(source.companyName, source.companyNameEn, DEFAULT_SITE_TITLE_BI),
        aboutBi: bilingualOrDefault(source.footerAbout, source.footerAboutEn, DEFAULT_FOOTER_ABOUT_BI),
        socials: buildSocials(source.socials),
        email: source.email || "",
        address: source.address || "",
        addressBi: bilingual(source.address, source.addressEn),
        phones,
        primaryPhone,
        whatsapp,
        quoteLink: withWhatsappMessage(whatsapp, DEFAULT_QUOTE_MESSAGE),
        mapUrl: isEmbeddableMap(source.mapUrl) ? source.mapUrl : "",
        site: buildSiteSettings(source),
    };
};
