// Shared SEO fields used by public content. Each text has an English twin (the "En" field).
// Empty English means the site falls back to the Arabic value, or to the generated English text (see seo.util.js).
import { absoluteUrl } from "./url.schema.js";

const text = (maxlength = 500) => ({ type: String, trim: true, maxlength, default: "" });

export const seoDefinition = () => ({
    title: text(200),
    titleEn: text(200),
    description: text(400),
    descriptionEn: text(400),
    // Kept because the client explicitly requested an editable field; search engines may ignore it.
    keywords: text(500),
    keywordsEn: text(500),
    canonical: absoluteUrl({ maxlength: 500 }),
    noindex: { type: Boolean, default: false },
    ogTitle: text(200),
    ogTitleEn: text(200),
    ogDescription: text(400),
    ogDescriptionEn: text(400),
    ogImage: absoluteUrl({ maxlength: 500 }),
});
