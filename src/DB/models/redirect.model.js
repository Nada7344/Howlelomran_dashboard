import mongoose from "mongoose";
import "../schemas/validation-messages.js";
import { RedirectStatusEnum } from "../../common/enums/index.js";
import { normalizePath } from "../../common/utils/url.util.js";
import { bumpRedirectVersion } from "../../common/utils/redirect-cache.util.js";

// Old URL -> new URL. Used by the redirect middleware (301 for moved pages).
const redirectSchema = new mongoose.Schema(
    {
        from: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            maxlength: 500,
            match: [/^\/[^?#\s]*$/, "الرابط القديم لازم يكون مسارًا يبدأ بـ / ومن غير ? أو #"],
        },
        to: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
            // A path on this site, or a full http(s) URL. Nothing else (no javascript:).
            match: [/^(\/(?!\/)[^\s]*|https?:\/\/[^\s]+)$/i, "الرابط الجديد لازم يكون مسارًا يبدأ بـ / أو رابطًا كاملًا يبدأ بـ http:// أو https://"],
        },
        statusCode: {
            type: Number,
            enum: Object.values(RedirectStatusEnum),
            default: RedirectStatusEnum.Permanent,
        },
        isActive: { type: Boolean, default: true },
        note: { type: String, trim: true, maxlength: 300, default: "" },
    },
    { collection: "Redirect", timestamps: true, strict: true },
);

redirectSchema.pre("validate", async function () {
    if (!this.from || !this.to) return; // the required checks report these

    // Store the rule in the same form the middleware compares against.
    this.from = normalizePath(this.from);
    if (this.to.startsWith("/")) {
        this.to = normalizePath(this.to);
    }

    if (this.from === this.to) {
        this.invalidate("to", "التحويل لا يمكن أن يشاور على نفس الرابط");
        return;
    }

    // Stop the simplest loop: A -> B while B -> A already exists.
    // Longer chains are not followed by the middleware (it redirects once), so they cannot loop at runtime.
    if (this.to.startsWith("/") && this.isActive) {
        const reverse = await this.constructor.exists({
            from: this.to,
            to: this.from,
            isActive: true,
            _id: { $ne: this._id },
        });
        if (reverse) {
            this.invalidate("to", "التحويل ده هيعمل حلقة مع تحويل موجود بالفعل");
        }
    }
});

redirectSchema.post("save", bumpRedirectVersion);
redirectSchema.post(
    ["updateOne", "updateMany", "findOneAndUpdate", "deleteOne", "deleteMany", "findOneAndDelete"],
    bumpRedirectVersion,
);

export const RedirectModel =
    mongoose.models.Redirect || mongoose.model("Redirect", redirectSchema);
