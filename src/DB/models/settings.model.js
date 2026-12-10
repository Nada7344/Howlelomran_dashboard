import mongoose from "mongoose";
import "../schemas/validation-messages.js";
import { absoluteUrl, gaIdValidator, gtmIdValidator, safeUrl } from "../schemas/index.js";
const plainString = (maxlength = 300) => ({ type: String, trim: true, maxlength, default: "" });
const settingsSchema = new mongoose.Schema({
    key: { type: String, default: "main", unique: true, immutable: true },
    companyName: plainString(120),
    companyNameEn: plainString(120),
    footerAbout: plainString(400),
    footerAboutEn: plainString(400),
    phones: { type: [plainString(30)], default: [] },
    email: { ...plainString(254), lowercase: true, match: [/^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/, "البريد الإلكتروني غير صحيح"] },
    address: plainString(300),
    addressEn: plainString(300),
    mapUrl: safeUrl({ maxlength: 1000 }),
    socials: {
        facebook: safeUrl({ maxlength: 500 }), instagram: safeUrl({ maxlength: 500 }),
        whatsapp: safeUrl({ maxlength: 500 }), tiktok: safeUrl({ maxlength: 500 }),
        youtube: safeUrl({ maxlength: 500 }), linkedin: safeUrl({ maxlength: 500 }),
    },
    analytics: {
        gtmId: { ...plainString(40), validate: gtmIdValidator },
        gaId: { ...plainString(40), validate: gaIdValidator },
        gscVerification: { ...plainString(200), match: [/^$|^[A-Za-z0-9_-]+$/, "كود التحقق غير صحيح"] },
    },
    defaultSeo: {
        titleTemplate: plainString(200),
        titleTemplateEn: plainString(200),
        description: plainString(400),
        descriptionEn: plainString(400),
        keywords: plainString(500),
        keywordsEn: plainString(500),
        ogImage: absoluteUrl({ maxlength: 500 }),
    },
}, { collection: "Settings", timestamps: true, strict: true });
export const SettingsModel = mongoose.models.Settings || mongoose.model("Settings", settingsSchema);