import { Components } from "../admin.components.js";

export const HIDDEN = { list: false, show: false, edit: false, filter: false };

// Shown under every English field. Empty English fields fall back to the Arabic text on the site.
export const EN_HINT = "يظهر لما الزائر يختار English. لو فاضي يظهر النص العربي";

// The "SEO" group of a record. The group is drawn by SeoSection (Google preview + the fields below),
// the title/description boxes have character counters and the sharing image is picked from the library.
// `label` is the Arabic name of the field (see property-labels.js).
export const seoProperties = (start = 900) => ({
    seo: {
        label: "محركات البحث والمشاركة SEO", position: start, components: { edit: Components.SeoSection },
        isVisible: { list: false, filter: false, show: true, edit: true },
    },
    "seo.title": { label: "عنوان محركات البحث", components: { edit: Components.SeoTextField }, custom: { kind: "title" } },
    "seo.titleEn": { label: "عنوان محركات البحث بالإنجليزي", description: EN_HINT, components: { edit: Components.SeoTextField }, custom: { kind: "title" } },
    "seo.description": { label: "وصف محركات البحث", type: "textarea", components: { edit: Components.SeoTextField }, custom: { kind: "description", multiline: true } },
    "seo.descriptionEn": { label: "وصف محركات البحث بالإنجليزي", type: "textarea", description: EN_HINT, components: { edit: Components.SeoTextField }, custom: { kind: "description", multiline: true } },
    "seo.keywords": { label: "الكلمات المفتاحية" },
    "seo.keywordsEn": { label: "الكلمات المفتاحية بالإنجليزي", description: EN_HINT },
    "seo.canonical": { label: "الرابط الأساسي Canonical", description: "سيبه فاضي إلا لو الصفحة ليها رابط أساسي تاني" },
    "seo.noindex": { label: "منع الفهرسة" },
    "seo.ogTitle": { label: "عنوان المشاركة", components: { edit: Components.SeoTextField }, custom: { kind: "title" } },
    "seo.ogTitleEn": { label: "عنوان المشاركة بالإنجليزي", description: EN_HINT, components: { edit: Components.SeoTextField }, custom: { kind: "title" } },
    "seo.ogDescription": { label: "وصف المشاركة", type: "textarea", components: { edit: Components.SeoTextField }, custom: { kind: "description", multiline: true } },
    "seo.ogDescriptionEn": { label: "وصف المشاركة بالإنجليزي", type: "textarea", description: EN_HINT, components: { edit: Components.SeoTextField }, custom: { kind: "description", multiline: true } },
    "seo.ogImage": { label: "صورة المشاركة", components: { edit: Components.OgImagePicker } },
});
