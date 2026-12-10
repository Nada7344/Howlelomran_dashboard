import { v2 as cloudinary } from "cloudinary";
import { readFile } from "node:fs/promises";
import { BaseProvider } from "@adminjs/upload";
import { CLOUD_API_KEY, CLOUD_API_SECRET, CLOUD_NAME } from "../../../config/config.service.js";

cloudinary.config({
    cloud_name: CLOUD_NAME,
    api_key: CLOUD_API_KEY,
    api_secret: CLOUD_API_SECRET,
    secure: true,
});

// These are checked on the server, not only in the browser.
export const ALLOWED_IMAGE_MIME_TYPES = Object.freeze(["image/jpeg", "image/png", "image/webp"]);
export const ALLOWED_IMAGE_FORMATS = Object.freeze(["jpg", "jpeg", "png", "webp"]);
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Delivery URL that serves WebP or AVIF automatically when the browser supports it.
export const optimizedImageUrl = (publicId, { width } = {}) => {
    if (!publicId) return "";

    return cloudinary.url(publicId, {
        secure: true,
        fetch_format: "auto",
        quality: "auto",
        // Stable, clean URLs: no version segment (v1/) and no analytics query string (?_a=...).
        force_version: false,
        analytics: false,
        ...(width ? { width, crop: "limit" } : {}),
    });
};

// The storage provider used by the AdminJS upload feature (@adminjs/upload).
// The feature calls upload() with the temp file from the dashboard, stores the key in the record
// (as publicId), and calls path() to show the preview. Only the temp file is read. Nothing is kept on the server disk.
export class CloudinaryProvider extends BaseProvider {
    constructor() {
        // The bucket name is only a label here. Cloudinary has no buckets.
        super("cloudinary");
    }

    async upload(file, key) {
        if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
            throw new Error("مسموح فقط بصور JPG وPNG وWebP");
        }
        if (!file.size || file.size > MAX_IMAGE_BYTES) {
            throw new Error("حجم الصورة لازم يكون أقل من 5 ميجابايت");
        }
        const bytes = await readFile(file.path);
        const isJpeg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
        const isPng = bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
        const isWebp = bytes.length > 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
        if (!(isJpeg || isPng || isWebp)) throw new Error("محتوى الملف ليس صورة JPG أو PNG أو WebP صالحة");

        await cloudinary.uploader.upload(file.path, {
            public_id: key,
            resource_type: "image",
            overwrite: false,
            allowed_formats: ALLOWED_IMAGE_FORMATS,
        });
    }

    // Removes the image from Cloudinary. Called when an image is deleted or replaced.
    async delete(key) {
        try {
            await cloudinary.uploader.destroy(key, { resource_type: "image", invalidate: true });
        } catch (error) {
            // A missing file on Cloudinary must not block deleting the record.
            console.error("Failed to delete image from Cloudinary:", key, error.message);
        }
    }

    path(key) {
        return optimizedImageUrl(key);
    }
}

export const cloudinaryProvider = new CloudinaryProvider();
