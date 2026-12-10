import mongoose from "mongoose";
import "../schemas/validation-messages.js";
import { PublishStatusEnum } from "../../common/enums/index.js";
import { fillUniqueSlug, seoDefinition, slugDefinition } from "../schemas/index.js";

const serviceSchema = new mongoose.Schema({
    slug: slugDefinition(),
    title: { type: String, trim: true, maxlength: 150, required: true },
    titleEn: { type: String, trim: true, maxlength: 150, default: "" },
    description: { type: String, trim: true, maxlength: 3000, default: "" },
    descriptionEn: { type: String, trim: true, maxlength: 3000, default: "" },
    icon: { type: String, trim: true, maxlength: 500, default: "" },
    whatsappMessage: { type: String, trim: true, maxlength: 300, default: "" },
    images: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Media" }], default: [] },
    seo: seoDefinition(),
    status: { type: String, enum: Object.values(PublishStatusEnum), default: PublishStatusEnum.Draft, index: true },
    order: { type: Number, default: 0 },
}, { collection: "Service", timestamps: true, strict: true });
serviceSchema.index({ status: 1, order: 1 });
serviceSchema.pre("validate", async function () { await fillUniqueSlug(this, this.title); });
export const ServiceModel = mongoose.models.Service || mongoose.model("Service", serviceSchema);
