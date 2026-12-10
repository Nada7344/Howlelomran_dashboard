// Section views shared by the home page and the custom pages (/p/:slug).
// Builds the template data for one dashboard section. Nothing here touches the database.
import { bilingual, bilingualParagraphs, bilingualTitle } from "../utils/bilingual.util.js";
import { IMAGE_WIDTHS, mediaAltBi, mediaUrl } from "../utils/media.util.js";
import { SectionTypeEnum } from "../enums/index.js";

export const byOrder = (list = []) => [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
export const isExternal = (url = "") => /^https?:\/\//i.test(url);

export const KNOWN_SECTION_TYPES = new Set(Object.values(SectionTypeEnum));

// Section ids are used by the navbar links and by main.js (active link highlighting).
// "artical" is spelled that way on purpose: the navbar links to #artical.
const SECTION_IDS = Object.freeze({
    [SectionTypeEnum.Hero]: "hero",
    [SectionTypeEnum.About]: "about",
    [SectionTypeEnum.Services]: "services",
    [SectionTypeEnum.Article]: "artical",
    [SectionTypeEnum.Why]: "why",
    [SectionTypeEnum.Contact]: "contact",
});


// Button variants from the dashboard, mapped to the classes the design uses.
const BUTTON_STYLES = Object.freeze({
    primary: { className: "btn btn-primary btn-lg", icon: "" },
    call: { className: "btn btn-primary btn-lg", icon: "fas fa-phone-alt ms-2" },
    secondary: { className: "btn btn-outline-light btn-lg", icon: "fas fa-arrow-left ms-2" },
    whatsapp: { className: "btn btn-success btn-lg", icon: "fab fa-whatsapp ms-2" },
});


const toButtons = (buttons = []) =>
    byOrder(buttons).map((button) => {
        const style = BUTTON_STYLES[button.variant] || BUTTON_STYLES.primary;
        return {
            label: bilingual(button.label, button.labelEn),
            url: button.url || "#",
            external: isExternal(button.url),
            className: style.className,
            icon: style.icon,
        };
    });

const toItems = (items = []) =>
    byOrder(items).map((item) => ({
        title: bilingual(item.title, item.titleEn),
        body: bilingual(item.body, item.bodyEn),
    }));

// One section, ready for the templates. Text fields are { ar, en } (see bilingual.util.js).
// Items keep their saved order; each template reads them by position.
export const toSectionView = (section) => ({
    type: section.type,
    id: SECTION_IDS[section.type] || `section-${String(section._id)}`,
    eyebrow: bilingual(section.content, section.contentEn),
    title: bilingualTitle(section.title, section.titleEn),
    paragraphs: bilingualParagraphs(section.body, section.bodyEn),
    image: mediaUrl(section.image, IMAGE_WIDTHS.section),
    // The section's own alt text first, then the image record's alt text.
    imageAltBi: section.imageAlt || section.imageAltEn
        ? bilingual(section.imageAlt, section.imageAltEn)
        : mediaAltBi(section.image),
    items: toItems(section.items),
    buttons: toButtons(section.buttons),
});
