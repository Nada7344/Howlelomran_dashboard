import mongoose from "mongoose";
import "../schemas/validation-messages.js";
import { optimizedImageUrl } from "../../common/services/cloudinary.service.js";
const plain = (max = 500) => ({ type: String, trim: true, maxlength: max, default: "" });
const mediaSchema = new mongoose.Schema({
    publicId: { type: String, trim: true, default: "", index: true },
    secureUrl: { type: String, trim: true, default: "" },
    filename: plain(255),
    originalFilename: plain(255),
    mimeType: plain(100),
    size: { type: Number, default: 0, min: 0 },
    alt: { ...plain(200), required: function () { return Boolean(this.publicId); } },
    // English version of the alt text. Empty means the Arabic alt text is used.
    altEn: plain(200),
    title: plain(150),
    description: plain(1000),
    keywords: plain(500),
    caption: plain(300),
    uploadedAt: { type: Date, default: Date.now },
}, { collection: "Media", timestamps: true, strict: true });
mediaSchema.pre("validate", function () {
    if (this.publicId) {
        this.secureUrl = optimizedImageUrl(this.publicId);
        if (!this.originalFilename && this.filename) this.originalFilename = this.filename;
    }
});
export const MediaModel = mongoose.models.Media || mongoose.model("Media", mediaSchema);
