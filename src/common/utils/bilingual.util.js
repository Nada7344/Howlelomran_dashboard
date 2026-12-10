// Bilingual text for the public pages. Every visible text that comes from the dashboard is { ar, en }.
// The server renders the Arabic text, and the English is kept in data-ar / data-en attributes.
// js/lang.js swaps them when the visitor picks English, the same way it swaps the static text.
// An empty English value falls back to the Arabic one, so a missing translation never leaves a blank.
import { splitAccent, splitParagraphs } from "./text.util.js";

const clean = (value) => String(value ?? "").trim();

export const bilingual = (ar, en) => {
    const arabic = clean(ar);
    return { ar: arabic, en: clean(en) || arabic };
};

// Like bilingual(), but for a list of candidates: the first non-empty Arabic value and the first non-empty
// English value, each taken on its own. English falls back to the Arabic as a whole, so it never comes out blank.
export const firstBilingual = (candidates = []) => {
    const ar = candidates.map((candidate) => clean(candidate?.ar)).find(Boolean) || "";
    const en = candidates.map((candidate) => clean(candidate?.en)).find(Boolean) || "";
    return { ar, en: en || ar };
};

export const hasText = (text) => Boolean(text && (text.ar || text.en));

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeAttribute = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ESCAPES[character]);

// Attributes for a bilingual text, written inside a tag:
//   <span <%- bi(text) %>><%= text.ar %></span>
export const bilingualAttributes = (text) => {
    const value = text || { ar: "", en: "" };
    return `data-ar="${escapeAttribute(value.ar)}" data-en="${escapeAttribute(value.en)}"`;
};

// The alt attribute of an image, in both languages. The Arabic text is in `alt`; js/lang.js swaps it
// for the English text. Use it inside an <img> tag:  <img src="..." <%- altAttr(text) %>>
export const altAttributes = (text) => {
    const value = text || { ar: "", en: "" };
    return `alt="${escapeAttribute(value.ar)}" data-alt-ar="${escapeAttribute(value.ar)}" data-alt-en="${escapeAttribute(value.en)}"`;
};

// A meta tag's content attribute, in both languages (the `content` of <meta> tags, which bi() cannot cover):
//   <meta name="description" <%- contentAttributes(text) %>>
export const contentAttributes = (text) => {
    const value = text || { ar: "", en: "" };
    return `content="${escapeAttribute(value.ar)}" data-content-ar="${escapeAttribute(value.ar)}" data-content-en="${escapeAttribute(value.en)}"`;
};

// A title with *accent* markers, in both languages. The accent part keeps its own English text.
// If the English title has no accent marker, the whole English title goes into `before`.
export const bilingualTitle = (ar, en) => {
    const arabic = splitAccent(ar);
    const englishSource = clean(en);
    let english = splitAccent(englishSource || clean(ar));
    if (englishSource && arabic.accent && !english.accent) {
        english = { before: englishSource, accent: "", after: "" };
    }
    return {
        before: bilingual(arabic.before, english.before),
        accent: bilingual(arabic.accent, english.accent),
        after: bilingual(arabic.after, english.after),
        hasText: Boolean(arabic.before || arabic.accent || arabic.after || english.before || english.accent || english.after),
    };
};

// Body text in paragraphs. Paragraph N of the English text pairs with paragraph N of the Arabic text,
// so both languages should have the same number of paragraphs.
export const bilingualParagraphs = (ar, en) => {
    const arabic = splitParagraphs(ar);
    const english = splitParagraphs(en);
    return arabic.map((paragraph, index) => bilingual(paragraph, english[index]));
};

// The first paragraph of a text, in both languages, without the English fallback to Arabic.
// Used where a missing English value should fall through to the next candidate (see firstBilingual).
export const firstParagraphBi = (ar, en) => ({
    ar: clean(splitParagraphs(ar)[0]),
    en: clean(splitParagraphs(en)[0]),
});
