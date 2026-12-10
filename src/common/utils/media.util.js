// Turns Media documents (populated from the database) into the shape the templates read.
// A missing record or a record without a delivery URL is skipped.
import { bilingual } from "./bilingual.util.js";

// Display widths (in CSS px x ~2 for sharp screens) used when asking Cloudinary for an image.
// Without a width the visitor downloads the original upload (up to 5 MB) even for a small card.
export const IMAGE_WIDTHS = Object.freeze({
    thumb: 480,    // small thumbnails in the gallery
    card: 800,     // service and project cards
    section: 1000, // images inside page sections (about, article, why, custom)
    cover: 1200,   // gallery cover on the project and service pages
    banner: 1600,  // full-width banners
});

// Adds a width limit to a Cloudinary delivery URL. `c_limit` only shrinks: an image narrower than `width`
// is never enlarged. The stored URL is not changed, so records saved before this change keep working.
// Anything that is not a Cloudinary upload URL is returned as it is.
export const sizedImageUrl = (url = "", width) => {
    if (!url || !width) return url || "";
    const marker = "/image/upload/";
    const at = url.indexOf(marker);
    if (at === -1) return url;
    const head = url.slice(0, at + marker.length);
    return `${head}c_limit,w_${Math.round(width)}/${url.slice(head.length)}`;
};

// The alt text of a media record, in both languages. Without a record's own alt text, the fallback is used.
export const mediaAltBi = (media, fallback = { ar: "", en: "" }) => {
    if (media?.alt || media?.altEn) return bilingual(media.alt, media.altEn);
    return bilingual(fallback.ar, fallback.en);
};

// The delivery URL of a media record at the given width ("" when there is no record or no URL).
export const mediaUrl = (media, width) => sizedImageUrl(media?.secureUrl, width);

export const toImageView = (media, fallbackAlt = { ar: "", en: "" }) => {
    if (!media?.secureUrl) return null;
    return {
        url: mediaUrl(media, IMAGE_WIDTHS.cover),
        cardUrl: mediaUrl(media, IMAGE_WIDTHS.card),
        thumbUrl: mediaUrl(media, IMAGE_WIDTHS.thumb),
        altBi: mediaAltBi(media, fallbackAlt),
    };
};

// Keeps the saved order, so the first image is always the cover.
export const toGallery = (images = [], fallbackAlt = { ar: "", en: "" }) =>
    images.map((media) => toImageView(media, fallbackAlt)).filter(Boolean);
