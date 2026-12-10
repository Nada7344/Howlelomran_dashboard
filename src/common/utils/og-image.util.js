// Cloudinary URLs for social-sharing (Open Graph) images and dashboard thumbnails.
// Pure string building from the cloud name and the image's public id, so it also runs in the dashboard bundle.
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "../constants/index.js";

const BASE = "https://res.cloudinary.com";

const encodePublicId = (publicId) => String(publicId).split("/").map(encodeURIComponent).join("/");

// 1200x630, cropped around the main subject, always a JPEG: WhatsApp and Facebook do not read AVIF/WebP reliably.
export const buildOgImageUrl = ({ cloudName, publicId }) => {
    if (!cloudName || !publicId) return "";
    const transform = `c_fill,g_auto,w_${OG_IMAGE_WIDTH},h_${OG_IMAGE_HEIGHT},f_jpg,q_auto`;
    return `${BASE}/${cloudName}/image/upload/${transform}/${encodePublicId(publicId)}`;
};

export const buildThumbnailUrl = ({ cloudName, publicId, width = 240, height = 160 }) => {
    if (!cloudName || !publicId) return "";
    return `${BASE}/${cloudName}/image/upload/c_fill,w_${width},h_${height},f_auto,q_auto/${encodePublicId(publicId)}`;
};

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// A URL "uses" a public id when the id is the last part of the path, with or without a file extension or query:
//   .../upload/c_fill,w_1200/site/media/abc-123      .../upload/v12/site/media/abc-123.jpg?x=1
// but not when the id is only the start of a longer one (site/media/abc-1234).
const publicIdPattern = (publicId) => new RegExp(`/${escapeRegExp(encodePublicId(publicId))}(?:[.?#]|$)`);

// True when `url` was built from this public id (used to stop deleting an image that is still a sharing image).
export const urlUsesPublicId = (url, publicId) => {
    if (!url || !publicId) return false;
    return publicIdPattern(publicId).test(String(url));
};

// The same test as a MongoDB filter, for finding every record whose sharing image is this public id.
export const publicIdUrlFilter = (publicId) => publicIdPattern(publicId);
